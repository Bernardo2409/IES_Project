import { BASE_URL, getAccessToken, apiFetch } from "./base";
import { User } from "./types";

const API_USERS_URL = `${BASE_URL}/users`;

export const authApi = {
  login: async (username: string, password: string) => {
    const response = await fetch(`${API_USERS_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.message || "Login failed");
    }

    const data = await response.json();
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);

    try {
      const userProfile = await authApi.getMe(data.access_token);
      if (userProfile) {
        localStorage.setItem("current_user", JSON.stringify(userProfile));
        localStorage.setItem("currentUserId", String(userProfile.id));
        window.dispatchEvent(new Event("userChanged"));
      }
    } catch {
      // profile not yet in DB, non-critical
    }

    return data;
  },

  logout: async () => {
    const refreshToken = localStorage.getItem("refresh_token");
    
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("current_user");
    localStorage.removeItem("currentUserId");
    
    if (refreshToken) {
      try {
        await fetch(`${API_USERS_URL}/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
      } catch (e) {
        console.error("Failed to logout from backend", e);
      }
    }
    
    window.location.href = "/login";
  },

  refreshToken: async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) return null;
    
    try {
      const response = await fetch(`${API_USERS_URL}/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) {
        authApi.logout();
        return null;
      }
      const data = await response.json();
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);
      return data.access_token;
    } catch {
      authApi.logout();
      return null;
    }
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("access_token");
  },

  getRoles: (): string[] => {
    const token = getAccessToken();
    if (!token) return [];
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.realm_access?.roles || [];
    } catch {
      return [];
    }
  },

  validateSession: async (): Promise<boolean> => {
    if (!authApi.isAuthenticated()) return false;
    try {
      const response = await fetch(`${API_USERS_URL}/me`, {
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${getAccessToken()}`
        },
      });
      if (response.status === 401) {
        await authApi.logout();
        return false;
      }
      return response.ok;
    } catch {
      return false;
    }
  },

  getMe: async (token?: string): Promise<User | null> => {
    const bearerToken = token ?? getAccessToken();
    const response = await fetch(`${API_USERS_URL}/me`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    });
    if (response.status === 401) {
      await authApi.logout();
      return null;
    }
    if (!response.ok) {
      throw new Error("Could not fetch user profile");
    }
    const data = await response.json();
    return {
      ...data,
      firstName: data.first_name || data.firstName,
      lastName: data.last_name || data.lastName,
      birthDate: data.birth_date || data.birthDate,
      lastActiveAt: data.last_active_at || data.lastActiveAt
    };
  },

  register: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    birthDate: string;
  }) => {
    const payload = {
      first_name: userData.firstName,
      last_name: userData.lastName,
      email: userData.email,
      username: userData.username,
      password: userData.password,
      birth_date: userData.birthDate
    };
    const response = await fetch(`${API_USERS_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || "Registration failed");
    }

    return await response.json();
  },
};

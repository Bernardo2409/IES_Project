import { BASE_URL } from "./api-utils";
import { User } from "./types";

const API_USERS_URL = `${BASE_URL}/users`;

export const authApi = {
  login: async (username: string, password: string) => {
    const response = await fetch(`${API_USERS_URL}/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    localStorage.setItem("current_roles", JSON.stringify(data.roles || []));

    try {
      const userProfile = await authApi.getMe();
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
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("current_roles");
    localStorage.removeItem("current_user");
    localStorage.removeItem("currentUserId");

    try {
      await fetch(`${API_USERS_URL}/logout`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
    } catch (e) {
      console.error("Failed to logout from backend", e);
    }
    
    window.location.href = "/login";
  },

  refreshToken: async (): Promise<string | null> => {
    try {
      const response = await fetch(`${API_USERS_URL}/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      const text = await response.text();
      const data = text ? JSON.parse(text) : {};

      if (!response.ok) {
        authApi.logout();
        return null;
      }
      
      localStorage.setItem("current_roles", JSON.stringify(data.roles || []));
      return data.authenticated ? "cookie" : null;
    } catch {
      authApi.logout();
      return null;
    }
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("current_user");
  },

  getRoles: (): string[] => {
    try {
      return JSON.parse(localStorage.getItem("current_roles") || "[]");
    } catch {
      return [];
    }
  },

  validateSession: async (): Promise<boolean> => {
    if (!authApi.isAuthenticated()) return false;
    try {
      const response = await fetch(`${API_USERS_URL}/me`, {
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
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

  getMe: async (): Promise<User | null> => {
    const response = await fetch(`${API_USERS_URL}/me`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (response.status === 401) {
      await authApi.logout();
      return null;
    }

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      throw new Error("Could not fetch user profile");
    }

    if (!data) return null;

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
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }

    return data;
  },
};

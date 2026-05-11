// Base URL for endpoints
const API_READINGS_URL = "http://localhost:8080/api/readings";
const API_USERS_URL = "http://localhost:8080/api/users";
const KEYCLOAK_URL = "http://localhost:8081/realms/ies-evoblast/protocol/openid-connect";
const KEYCLOAK_CLIENT_ID = "ies-backend";
const KEYCLOAK_CLIENT_SECRET = import.meta.env.VITE_KEYCLOAK_CLIENT_SECRET || "";
const BASE_URL = 'http://localhost:8080/api';

export const getAccessToken = (): string | null => {
  return localStorage.getItem("access_token");
};

export const getAuthenticatedUser = (): User | null => {
  const raw = localStorage.getItem("current_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/**
 * Gets the current user ID from localStorage or returns the default 3.
 */
export const getCurrentUserId = (): number => {
  const user = getAuthenticatedUser();
  if (user) return user.id;
  const savedId = localStorage.getItem("currentUserId");
  return savedId ? parseInt(savedId, 10) : 3;
};


export const setCurrentUserId = (id: number) => {
  localStorage.setItem("currentUserId", id.toString());
  window.dispatchEvent(new Event("userChanged"));
};


const authHeaders = () => {
  const token = getAccessToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export type ReadingType = "HEART_RATE" | "SPO2" | "STEPS" | "SWEAT" | "SLEEP" | "DISTANCE";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age?: number;
  weekly_steps_goal?: number;
  weekly_calories_goal?: number;
  weekly_active_minutes_goal?: number;
  birthDate?: string;
  lastActiveAt?: string;
}

// ─── Auth API ────────────────────────────────────────────────────────────────

export const authApi = {
  login: async (username: string, password: string) => {
    const params = new URLSearchParams();
    params.append("grant_type", "password");
    params.append("client_id", KEYCLOAK_CLIENT_ID);
    params.append("client_secret", KEYCLOAK_CLIENT_SECRET);
    params.append("username", username);
    params.append("password", password);

    const response = await fetch(`${KEYCLOAK_URL}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error_description || "Login failed");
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
    if (refreshToken) {
      const params = new URLSearchParams();
      params.append("client_id", KEYCLOAK_CLIENT_ID);
      params.append("client_secret", KEYCLOAK_CLIENT_SECRET);
      params.append("refresh_token", refreshToken);
      try {
        await fetch(`${KEYCLOAK_URL}/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: params,
        });
      } catch (e) {
        console.error("Failed to logout from Keycloak", e);
      }
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("current_user");
    localStorage.removeItem("currentUserId");
    window.location.href = "/login";
  },

  refreshToken: async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem("refresh_token");
    if (!refreshToken) return null;
    
    const params = new URLSearchParams();
    params.append("grant_type", "refresh_token");
    params.append("client_id", KEYCLOAK_CLIENT_ID);
    params.append("client_secret", KEYCLOAK_CLIENT_SECRET);
    params.append("refresh_token", refreshToken);
    
    try {
      const response = await fetch(`${KEYCLOAK_URL}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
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


  getMe: async (token?: string): Promise<User | null> => {
    const bearerToken = token ?? getAccessToken();
    const response = await fetch(`${API_USERS_URL}/me`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearerToken}`,
      },
    });
    if (response.status === 401) {
      authApi.logout();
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

// ─── User API ─────────────────────────────────────────────────────────────────

export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    try {
      const response = await fetch(API_USERS_URL, { headers: authHeaders() });
      if (!response.ok) throw new Error("Error fetching users");
      const data = await response.json();
      // Map snake_case to camelCase
      return data.map((u: any) => ({
        ...u,
        firstName: u.first_name || u.firstName,
        lastName: u.last_name || u.lastName,
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt
      }));
    } catch (error) {
      console.error("userApi.getAllUsers Error:", error);
      return [];
    }
  },
  getUserById: async (id: number): Promise<User | null> => {
    try {
      const response = await fetch(`${API_USERS_URL}/${id}`, { headers: authHeaders() });
      if (response.status === 401) {
        authApi.logout();
        return null;
      }
      if (!response.ok) throw new Error("Error fetching user");
      const u = await response.json();
      return {
        ...u,
        firstName: u.first_name || u.firstName,
        lastName: u.last_name || u.lastName,
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt
      };
    } catch (error) {
      console.error("userApi.getUserById Error:", error);
      return null;
    }
  },
  updateUser: async (id: number, data: Partial<User>): Promise<User | null> => {
    try {
      const response = await fetch(`${API_USERS_URL}/${id}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Error updating user");
      return await response.json();
    } catch (error) {
      console.error("userApi.updateUser Error:", error);
      return null;
    }
  },
  sendHeartbeat: async (id: number): Promise<void> => {
    try {
      await fetch(`${API_USERS_URL}/${id}/heartbeat`, { method: 'PUT', headers: authHeaders() });
    } catch (error) {
      console.error("Error sending heartbeat:", error);
    }
  }
};

// Adicione estas funções ao seu api.tsx
export const activityApi = {
  // Cria uma nova atividade
  startActivity: async (userId: number, type: string) => {
    const response = await fetch(`${BASE_URL}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        activity_type: type,
        started_at: new Date().toISOString()
      }),
    });
    return response.json();
  },

  // Finaliza a atividade
  endActivity: async (activityId: number, metrics?: { distanceKm?: number, caloriesBurned?: number, steps?: number, avgHeartRate?: number, customName?: string }) => {
    const response = await fetch(`${BASE_URL}/activities/${activityId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ended_at: new Date().toISOString(),
        distance_km: metrics?.distanceKm,
        calories_burned: metrics?.caloriesBurned,
        steps: metrics?.steps,
        avg_heart_rate: metrics?.avgHeartRate,
        custom_name: metrics?.customName
      }),
    });
    return response.json();
  },

  // Obter atividades de um utilizador
  getUserActivities: async (userId: number) => {
    try {
      const response = await fetch(`${BASE_URL}/activities/user/${userId}`);
      if (!response.ok) return [];
      return await response.json();
    } catch (error) {
      console.error("Error fetching activities:", error);
      return [];
    }
  }
};

// ─── Reading API ──────────────────────────────────────────────────────────────

export const readingApi = {
  postReading: async (value: number, type: ReadingType, activityId?: number) => {
    try {
      const response = await fetch(API_READINGS_URL, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          user_id: getCurrentUserId(),
          reading_type: type,
          value: value,
          measured_at: new Date().toISOString(),
          source_mode: "continuous",
          activity_id: activityId
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error saving ${type} reading:`, error);
      throw error;
    }
  },

  getHistory: async (type: ReadingType, userId: number = getCurrentUserId()) => {
    try {
      const response = await fetch(
        `${API_READINGS_URL}?userId=${userId}&type=${type}`,
        { headers: authHeaders() }
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error loading ${type} history:`, error);
      return [];
    }
  },

  getActivityReadings: async (activityId: number) => {
    try {
      const response = await fetch(`${API_READINGS_URL}?activityId=${activityId}`, { headers: authHeaders() });
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`Error loading activity readings:`, error);
      return [];
    }
  },

  deleteReading: async (id: number) => {
    try {
      const response = await fetch(`${API_READINGS_URL}/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Error deleting: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error("Error deleting reading:", error);
      throw error;
    }
  }
};

export const emergencyContactApi = {
  getContactsByUserId: async (userId: number): Promise<any[]> => {
    try {
      const response = await fetch(`${BASE_URL}/emergency-contacts/user/${userId}`, { headers: authHeaders() });
      if (!response.ok) throw new Error("Error fetching emergency contacts");
      return await response.json();
    } catch (error) {
      console.error("emergencyContactApi.getContactsByUserId Error:", error);
      return [];
    }
  },
  
  addContact: async (contact: any): Promise<any> => {
    try {
      const response = await fetch(`${BASE_URL}/emergency-contacts`, {
        method: "POST",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });
      if (!response.ok) throw new Error("Error adding emergency contact");
      return await response.json();
    } catch (error) {
      console.error("emergencyContactApi.addContact Error:", error);
      return null;
    }
  },

  deleteContact: async (id: number): Promise<boolean> => {
    try {
      const response = await fetch(`${BASE_URL}/emergency-contacts/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!response.ok) throw new Error("Error deleting emergency contact");
      return true;
    } catch (error) {
      console.error("emergencyContactApi.deleteContact Error:", error);
      return false;
    }
  }
};

export const notificationApi = {
  sendEmail: async (templateParams: any): Promise<void> => {
    try {
      const response = await fetch(`${BASE_URL}/notifications/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateParams),
      });
      if (!response.ok) throw new Error("Error sending email");
    } catch (error) {
      console.error("notificationApi.sendEmail Error:", error);
    }
  }
};

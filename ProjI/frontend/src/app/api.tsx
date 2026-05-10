// Base URL for endpoints
const API_READINGS_URL = "http://localhost:8080/api/readings";
const API_USERS_URL = "http://localhost:8080/api/users";
const KEYCLOAK_URL = "http://localhost:8081/realms/ies-evoblast/protocol/openid-connect";
const KEYCLOAK_CLIENT_ID = "ies-backend";
const KEYCLOAK_CLIENT_SECRET = import.meta.env.VITE_KEYCLOAK_CLIENT_SECRET || "";

/**
 * Gets the current user ID from localStorage or returns the default 3.
 */
export const getCurrentUserId = (): number => {
  const savedId = localStorage.getItem("currentUserId");
  return savedId ? parseInt(savedId, 10) : 3;
};

/**
 * Saves the current user ID to localStorage.
 */
export const setCurrentUserId = (id: number) => {
  localStorage.setItem("currentUserId", id.toString());
  window.dispatchEvent(new Event("userChanged"));
};

/**
 * Gets the access token from localStorage.
 */
export const getAccessToken = (): string | null => {
  return localStorage.getItem("access_token");
};

/**
 * Returns headers with Authorization token if available.
 */
const authHeaders = () => {
  const token = getAccessToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export type ReadingType = 'HEART_RATE' | 'SPO2' | 'STEPS' | 'SWEAT' | 'SLEEP' | 'DISTANCE';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age?: number;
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
    return data;
  },

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("currentUserId");
    window.location.href = "/login";
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem("access_token");
  },

  register: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    password: string;
    birthDate: string;
  }) => {
    // Register the user in your backend (which can sync with Keycloak via Admin API)
    const response = await fetch(`${API_USERS_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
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
      return await response.json();
    } catch (error) {
      console.error("userApi.getAllUsers Error:", error);
      return [];
    }
  },
  getUserById: async (id: number): Promise<User | null> => {
    try {
      const response = await fetch(`${API_USERS_URL}/${id}`, { headers: authHeaders() });
      if (!response.ok) throw new Error("Error fetching user");
      return await response.json();
    } catch (error) {
      console.error("userApi.getUserById Error:", error);
      return null;
    }
  }
};

// ─── Reading API ──────────────────────────────────────────────────────────────

export const readingApi = {

  postReading: async (value: number, type: ReadingType) => {
    try {
      const response = await fetch(API_READINGS_URL, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          userId: getCurrentUserId(),
          readingType: type,
          value: value,
          measuredAt: new Date().toISOString(),
          sourceMode: "continuous"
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
import emailjs from "@emailjs/browser";

// Base URL for endpoints
const API_READINGS_URL = "http://localhost:8080/api/readings";
const API_USERS_URL = "http://localhost:8080/api/users";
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
 * Gets the current user ID from localStorage or returns the default 1.
 */
export const getCurrentUserId = (): number => {
  const user = getAuthenticatedUser();
  if (user) return user.id;
  const savedId = localStorage.getItem("currentUserId");
  return savedId ? parseInt(savedId, 10) : 1;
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

/**
 * Centralized fetch wrapper that injects auth headers and handles 401 Unauthorized.
 */
const apiFetch = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  if (response.status === 401) {
    await authApi.logout();
    return response; // Still return the response for the caller to handle if needed
  }

  return response;
};

const fetchJson = async (url: string, options: RequestInit = {}) => {
  try {
    const response = await apiFetch(url, options);
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      const serverMessage = data?.message || data?.error;
      if (response.status === 401) {
        throw new Error(serverMessage || "You are not signed in anymore.");
      }
      if (response.status >= 500) {
        throw new Error(serverMessage || "Server error. Please try again later.");
      }
      throw new Error(serverMessage || "Something went wrong. Please try again.");
    }

    return data;
  } catch (error: any) {
    if (error?.name === "TypeError") {
      throw new Error("Network error. Please check your connection.");
    }
    throw error;
  }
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

export interface EmergencyContact {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  relationship?: string;
  email: string;
}

// ─── Auth API ────────────────────────────────────────────────────────────────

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
    
    // Clear local session data immediately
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
    
    // Force redirect to login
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
        headers: authHeaders(),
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

// ─── User API ─────────────────────────────────────────────────────────────────

interface BackendUser {
  id: number;
  first_name?: string;
  firstName?: string;
  last_name?: string;
  lastName?: string;
  email: string;
  birth_date?: string;
  birthDate?: string;
  last_active_at?: string;
  lastActiveAt?: string;
  weekly_steps_goal?: number;
  weekly_calories_goal?: number;
  weekly_active_minutes_goal?: number;
}

export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    try {
      const response = await apiFetch(API_USERS_URL);
      if (!response.ok) throw new Error("Error fetching users");
      const data = await response.json() as BackendUser[];
      // Map snake_case to camelCase
      return data.map((u) => ({
        ...u,
        firstName: u.first_name || u.firstName || "",
        lastName: u.last_name || u.lastName || "",
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt
      } as User));
    } catch (error) {
      console.error("userApi.getAllUsers Error:", error);
      return [];
    }
  },
  getUserById: async (id: number): Promise<User | null> => {
    try {
      const response = await apiFetch(`${API_USERS_URL}/${id}`);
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
  updateUser: async (id: number, data: any): Promise<User | null> => {
    try {
      // Map frontend camelCase to backend snake_case
      const payload = {
        ...data,
        ...(data.firstName ? { first_name: data.firstName } : {}),
        ...(data.lastName ? { last_name: data.lastName } : {}),
        ...(data.birthDate ? { birth_date: data.birthDate } : {}),
      };
      
      // Remove camelCase versions to keep payload clean
      delete payload.firstName;
      delete payload.lastName;
      delete payload.birthDate;

      const response = await apiFetch(`${API_USERS_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Error updating user");
      const u = await response.json();
      return {
        ...u,
        firstName: u.first_name || u.firstName,
        lastName: u.last_name || u.lastName,
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt
      };
    } catch (error) {
      console.error("userApi.updateUser Error:", error);
      return null;
    }
  },
  sendHeartbeat: async (id: number): Promise<void> => {
    try {
      await apiFetch(`${API_USERS_URL}/${id}/heartbeat`, { method: 'PUT' });
    } catch (error) {
      console.error("Error sending heartbeat:", error);
    }
  }
};

// Adicione estas funções ao seu api.tsx
export const activityApi = {
  // Cria uma nova atividade
  startActivity: async (userId: number, type: string) => {
    const response = await apiFetch(`${BASE_URL}/activities`, {
      method: 'POST',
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
    const response = await apiFetch(`${BASE_URL}/activities/${activityId}`, {
      method: 'PUT',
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
      const response = await apiFetch(`${BASE_URL}/activities/user/${userId}`);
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
      const response = await apiFetch(API_READINGS_URL, {
        method: "POST",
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

  getHistory: async (type: ReadingType, userId: number = getCurrentUserId(), limit: number = 100) => {
    try {
      return await fetchJson(
        `${API_READINGS_URL}?userId=${userId}&type=${type}&limit=${limit}`
      );
    } catch (error) {
      console.error(`Error loading ${type} history:`, error);
      throw error;
    }
  },

  getActivityReadings: async (activityId: number) => {
    try {
      const response = await apiFetch(`${API_READINGS_URL}?activityId=${activityId}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error(`Error loading activity readings:`, error);
      return [];
    }
  },

  deleteReading: async (id: number) => {
    try {
      const response = await apiFetch(`${API_READINGS_URL}/${id}`, {
        method: "DELETE"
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

export const sleepApi = {
  getSleepByUserId: async (userId: number, limit: number = 100) => {
    try {
      return await fetchJson(`${BASE_URL}/sleep?userId=${userId}&limit=${limit}`);
    } catch (error) {
      console.error("Error loading sleep for user:", error);
      throw error;
    }
  },

  getSleepByUserAndDate: async (userId: number, date: string) => {
    try {
      const response = await apiFetch(`${BASE_URL}/sleep/user/${userId}/date/${date}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Error loading sleep by date:", error);
      return null;
    }
  },

  createSleep: async (sleepObj: any) => {
    try {
      const response = await apiFetch(`${BASE_URL}/sleep`, {
        method: 'POST',
        body: JSON.stringify(sleepObj)
      });
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Error creating sleep entry:", error);
      throw error;
    }
  }
};

export const emergencyContactApi = {
  getContactsByUserId: async (userId: number): Promise<EmergencyContact[]> => {
    try {
      const response = await apiFetch(`${BASE_URL}/emergency-contacts/user/${userId}`);
      if (!response.ok) throw new Error("Error fetching emergency contacts");
      return await response.json();
    } catch (error) {
      console.error("emergencyContactApi.getContactsByUserId Error:", error);
      return [];
    }
  },
  
  addContact: async (contact: Omit<EmergencyContact, 'id'> & { user_id: number }): Promise<EmergencyContact | null> => {
    try {
      const response = await apiFetch(`${BASE_URL}/emergency-contacts`, {
        method: "POST",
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
      const response = await apiFetch(`${BASE_URL}/emergency-contacts/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Error deleting emergency contact");
      return true;
    } catch (error) {
      console.error("emergencyContactApi.deleteContact Error:", error);
      return false;
    }
  }
};

export interface EmailTemplateParams {
  to_email: string;
  subject?: string;
  body?: string;
  [key: string]: unknown;
}

export const notificationApi = {
  sendEmail: async (templateParams: EmailTemplateParams): Promise<void> => {
    console.log("[EmailJS] Attempting to send email with params:", templateParams);
    try {
      const SERVICE_ID = "service_emergency";
      const TEMPLATE_ID = "template_emergency_alert";
      const PUBLIC_KEY = "BtxkA4JCQEzrfv1iL";

      const response = await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          ...templateParams,
          to_name: templateParams.to_name || "Contact",
          user_name: templateParams.user_name || "User",
          heart_rate: templateParams.heart_rate,
          time: templateParams.time || new Date().toLocaleTimeString(),
          to_email: templateParams.to_email
        },
        PUBLIC_KEY
      );
      
      console.log("[EmailJS] Success!", response.status, response.text);
    } catch (error: any) {
      console.error("[EmailJS] Critical Error:", error);
      if (error?.status === 401) console.error("[EmailJS] Error: Invalid Public Key (401)");
      if (error?.status === 400) console.error("[EmailJS] Error: Check Service/Template IDs (400)");
      if (error?.text) console.error("[EmailJS] Response Text:", error.text);
      throw error;
    }
  }
};

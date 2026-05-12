// Base URL for endpoints
const API_READINGS_URL = "http://localhost:8080/api/readings";
const API_USERS_URL = "http://localhost:8080/api/users";
const BASE_URL = 'http://localhost:8080/api';
/**
 * Gets the current user ID from localStorage or returns the default 1.
 */
export const getCurrentUserId = (): number => {
  const savedId = localStorage.getItem("currentUserId");
  return savedId ? parseInt(savedId, 10) : 1;
};

/**
 * Saves the current user ID to localStorage.
 */
export const setCurrentUserId = (id: number) => {
  localStorage.setItem("currentUserId", id.toString());
  // Dispatch an event so other components know the user has changed
  window.dispatchEvent(new Event("userChanged"));
};

export type ReadingType = 'HEART_RATE' | 'SPO2' | 'STEPS' | 'SWEAT' | 'SLEEP' | 'DISTANCE';

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age?: number;
  weekly_steps_goal?: number;
  weekly_calories_goal?: number;
  weekly_active_minutes_goal?: number;
  lastActiveAt?: string;
}

export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    try {
      const response = await fetch(API_USERS_URL);
      if (!response.ok) throw new Error("Error fetching users");
      const data = await response.json();
      // Map snake_case to camelCase
      return data.map((u: any) => ({
        ...u,
        firstName: u.first_name || u.firstName,
        lastName: u.last_name || u.lastName,
        lastActiveAt: u.last_active_at || u.lastActiveAt
      }));
    } catch (error) {
      console.error("userApi.getAllUsers Error:", error);
      return [];
    }
  },
  getUserById: async (id: number): Promise<User | null> => {
    try {
      const response = await fetch(`${API_USERS_URL}/${id}`);
      if (!response.ok) throw new Error("Error fetching user");
      const u = await response.json();
      return {
        ...u,
        firstName: u.first_name,
        lastName: u.last_name,
        lastActiveAt: u.last_active_at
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
        headers: { 'Content-Type': 'application/json' },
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
      await fetch(`${API_USERS_URL}/${id}/heartbeat`, { method: 'PUT' });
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

export const readingApi = {
  
  postReading: async (value: number, type: ReadingType, activityId?: number) => {
    try {
      const response = await fetch(API_READINGS_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json" 
        },
        body: JSON.stringify({
          user_id: getCurrentUserId(),
          reading_type: type,
          value: value,
          measured_at: new Date().toISOString(),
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
      const response = await fetch(`${API_READINGS_URL}?userId=${userId}&type=${type}`);
      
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
      const response = await fetch(`${API_READINGS_URL}?activityId=${activityId}`);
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
      const response = await fetch(`${BASE_URL}/sleep?userId=${userId}&limit=${limit}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Error loading sleep for user:", error);
      return [];
    }
  },

  getSleepByUserAndDate: async (userId: number, date: string) => {
    try {
      const response = await fetch(`${BASE_URL}/sleep/user/${userId}/date/${date}`);
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Error loading sleep by date:", error);
      return null;
    }
  },

  createSleep: async (sleepObj: any) => {
    try {
      const response = await fetch(`${BASE_URL}/sleep`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
  getContactsByUserId: async (userId: number): Promise<any[]> => {
    try {
      const response = await fetch(`${BASE_URL}/emergency-contacts/user/${userId}`);
      if (!response.ok) throw new Error("Error fetching emergency contacts");
      return await response.json();
    } catch (error) {
      console.error("emergencyContactApi.getContactsByUserId Error:", error);
      return [];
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
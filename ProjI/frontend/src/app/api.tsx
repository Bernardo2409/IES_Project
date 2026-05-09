// Base URL for endpoints
const API_READINGS_URL = "http://localhost:8080/api/readings";
const API_USERS_URL = "http://localhost:8080/api/users";
const BASE_URL = 'http://localhost:8080/api';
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
}

export const userApi = {
  getAllUsers: async (): Promise<User[]> => {
    try {
      const response = await fetch(API_USERS_URL);
      if (!response.ok) throw new Error("Error fetching users");
      return await response.json();
    } catch (error) {
      console.error("userApi.getAllUsers Error:", error);
      return [];
    }
  },
  getUserById: async (id: number): Promise<User | null> => {
    try {
      const response = await fetch(`${API_USERS_URL}/${id}`);
      if (!response.ok) throw new Error("Error fetching user");
      return await response.json();
    } catch (error) {
      console.error("userApi.getUserById Error:", error);
      return null;
    }
  }
};
// Adicione estas funções ao seu api.tsx
export const activityApi = {
  // Cria uma nova atividade (Status: IN_PROGRESS)
  startActivity: async (userId: number, type: string) => {
    const response = await fetch(`${BASE_URL}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        type,
        status: 'IN_PROGRESS',
        startTime: new Date().toISOString()
      }),
    });
    return response.json();
  },

  // Finaliza a atividade
  endActivity: async (activityId: number, status: 'COMPLETED' | 'CANCELLED') => {
    const response = await fetch(`${BASE_URL}/activities/${activityId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status,
        endTime: new Date().toISOString()
      }),
    });
    return response.json();
  }
};

export const readingApi = {
  
  postReading: async (value: number, type: ReadingType) => {
    try {
      const response = await fetch(API_READINGS_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json" 
        },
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
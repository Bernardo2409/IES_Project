import { BASE_URL, apiFetch, fetchJson } from "./base";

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
      const text = await response.text();
      return text ? JSON.parse(text) : null;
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
      const text = await response.text();
      return text ? JSON.parse(text) : {};
    } catch (error) {
      console.error("Error creating sleep entry:", error);
      throw error;
    }
  }
};

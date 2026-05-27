import { BASE_URL, apiFetch, getCurrentUserId, fetchJson } from "./base";
import { ReadingType } from "./types";

const API_READINGS_URL = `${BASE_URL}/readings`;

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

      const text = await response.text();
      return text ? JSON.parse(text) : {};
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
      const text = await response.text();
      return text ? JSON.parse(text) : [];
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

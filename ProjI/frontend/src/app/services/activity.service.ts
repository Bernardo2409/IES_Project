import { BASE_URL, apiFetch } from "./base";

export const activityApi = {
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

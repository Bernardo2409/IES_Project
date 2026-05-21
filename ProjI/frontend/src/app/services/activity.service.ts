import { BASE_URL, apiFetch } from "./base";

export const activityApi = {
  createFinishedActivity: async (
    userId: number, 
    type: string, 
    startedAt: string, 
    metrics: { distanceKm: number, caloriesBurned: number, steps: number, avgHeartRate: number }
  ) => {
    const response = await apiFetch(`${BASE_URL}/activities`, {
      method: 'POST',
      body: JSON.stringify({
        user_id: userId,
        activity_type: type,
        started_at: startedAt,
        ended_at: new Date().toISOString(), // Grava o fim e o início ao mesmo tempo
        distance_km: metrics.distanceKm,
        calories_burned: metrics.caloriesBurned,
        steps: metrics.steps,
        avg_heart_rate: metrics.avgHeartRate
      }),
    });
    return response.json();
  },
  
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

  abortActivity: async (activityId: number) => {
    try {
      const response = await apiFetch(`${BASE_URL}/activities/${activityId}/abort`, {
        method: 'POST',
        keepalive: true, 
      });
      return response;
    } catch (error) {
      console.error("Error aborting activity:", error);
    }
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

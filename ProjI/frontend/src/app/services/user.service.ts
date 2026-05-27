import { BASE_URL, apiFetch } from "./base";
import { User } from "./types";

const API_USERS_URL = `${BASE_URL}/users`;

interface BackendUser {
  id: number;
  first_name?: string;
  firstName?: string;
  last_name?: string;
  lastName?: string;
  email: string;
  birth_date?: string;
  birthDate?: string;
  heart_rate_min?: number;
  heartRateMin?: number;
  heart_rate_max?: number;
  heartRateMax?: number;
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
      const text = await response.text();
      const data = (text ? JSON.parse(text) : []) as BackendUser[];
      return data.map((u) => ({
        ...u,
        firstName: u.first_name || u.firstName || "",
        lastName: u.last_name || u.lastName || "",
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt,
        heart_rate_min: u.heart_rate_min ?? u.heartRateMin,
        heart_rate_max: u.heart_rate_max ?? u.heartRateMax,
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
      const text = await response.text();
      const u = text ? JSON.parse(text) : null;
      if (!u) return null;
      return {
        ...u,
        firstName: u.first_name || u.firstName,
        lastName: u.last_name || u.lastName,
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt,
        heart_rate_min: u.heart_rate_min ?? u.heartRateMin,
        heart_rate_max: u.heart_rate_max ?? u.heartRateMax,
      };
    } catch (error) {
      console.error("userApi.getUserById Error:", error);
      return null;
    }
  },
  updateUser: async (id: number, data: any): Promise<User | null> => {
    try {
      const payload = {
        ...data,
        ...(data.firstName ? { first_name: data.firstName } : {}),
        ...(data.lastName ? { last_name: data.lastName } : {}),
        ...(data.birthDate ? { birth_date: data.birthDate } : {}),
      };
      
      delete payload.firstName;
      delete payload.lastName;
      delete payload.birthDate;

      const response = await apiFetch(`${API_USERS_URL}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Error updating user");
      const text = await response.text();
      const u = text ? JSON.parse(text) : null;
      if (!u) return null;
      return {
        ...u,
        firstName: u.first_name || u.firstName,
        lastName: u.last_name || u.lastName,
        birthDate: u.birth_date || u.birthDate,
        lastActiveAt: u.last_active_at || u.lastActiveAt,
        heart_rate_min: u.heart_rate_min ?? u.heartRateMin,
        heart_rate_max: u.heart_rate_max ?? u.heartRateMax,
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
  },
  deleteUser: async (id: number): Promise<boolean> => {
    try {
      const response = await apiFetch(`${API_USERS_URL}/${id}`, { method: 'DELETE' });
      return response.ok;
    } catch (error) {
      console.error("userApi.deleteUser Error:", error);
      return false;
    }
  }
};

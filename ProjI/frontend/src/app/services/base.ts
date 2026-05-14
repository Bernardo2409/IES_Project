import { authApi } from "./auth.service";

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const getAccessToken = (): string | null => {
  return localStorage.getItem("access_token");
};

export const getAuthenticatedUser = (): any => {
  const raw = localStorage.getItem("current_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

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

export const authHeaders = () => {
  const token = getAccessToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const apiFetch = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  if (response.status === 401) {
    await authApi.logout();
    return response;
  }

  return response;
};

export const fetchJson = async (url: string, options: RequestInit = {}) => {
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

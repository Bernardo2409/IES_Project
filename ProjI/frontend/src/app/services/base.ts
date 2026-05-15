import { authApi } from "./auth.service";
import { 
  BASE_URL, 
  authHeaders 
} from "./api-utils";

export * from "./api-utils";

export const apiFetch = async (url: string, options: RequestInit = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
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

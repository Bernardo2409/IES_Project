import { authApi } from "./auth.service";
import { 
  BASE_URL, 
  authHeaders 
} from "./api-utils";

export * from "./api-utils";

let refreshPromise: Promise<string | null> | null = null;

export const apiFetch = async (url: string, options: RequestInit = {}) => {
  const doFetch = () => fetch(url, {
    ...options,
    credentials: "include",
    headers: {
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });

  let response = await doFetch();

  if (response.status === 401) {
    if (!refreshPromise) {
      refreshPromise = authApi.refreshToken().finally(() => {
        refreshPromise = null;
      });
    }

    const hasRefreshed = await refreshPromise;
    
    if (hasRefreshed) {
      // Retry the original request
      response = await doFetch();
    }

    // If it's still 401 after retry, or if refresh failed
    if (response.status === 401) {
      await authApi.logout();
    }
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

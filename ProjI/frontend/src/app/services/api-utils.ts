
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

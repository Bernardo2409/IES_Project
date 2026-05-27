import { BASE_URL, apiFetch } from "./base";

const API_ADMIN_URL = `${BASE_URL}/admin`;

export interface AuditLog {
  id: number;
  action: string;
  performed_by: string;
  entity_type: string;
  entity_id: number;
  details: string;
  created_at: string;
}

export const adminApi = {
  getAuditLogs: async (): Promise<AuditLog[]> => {
    try {
      const response = await apiFetch(`${API_ADMIN_URL}/audit-logs`);
      if (!response.ok) throw new Error("Error fetching audit logs");
      const text = await response.text();
      return text ? JSON.parse(text) : [];
    } catch (error) {
      console.error("adminApi.getAuditLogs Error:", error);
      return [];
    }
  },
  clearAuditLogs: async (): Promise<boolean> => {
    try {
      const response = await apiFetch(`${API_ADMIN_URL}/audit-logs`, {
        method: "DELETE"
      });
      return response.ok;
    } catch (error) {
      console.error("adminApi.clearAuditLogs Error:", error);
      return false;
    }
  }
};

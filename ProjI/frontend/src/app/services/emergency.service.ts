import { BASE_URL, apiFetch } from "./base";
import { EmergencyContact } from "./types";

export const emergencyContactApi = {
  getContactsByUserId: async (userId: number): Promise<EmergencyContact[]> => {
    try {
      const response = await apiFetch(`${BASE_URL}/emergency-contacts/user/${userId}`);
      if (!response.ok) throw new Error("Error fetching emergency contacts");
      const text = await response.text();
      return text ? JSON.parse(text) : [];
    } catch (error) {
      console.error("emergencyContactApi.getContactsByUserId Error:", error);
      return [];
    }
  },
  
  addContact: async (contact: Omit<EmergencyContact, 'id'> & { user_id: number }): Promise<EmergencyContact | null> => {
    try {
      const response = await apiFetch(`${BASE_URL}/emergency-contacts`, {
        method: "POST",
        body: JSON.stringify(contact),
      });
      if (!response.ok) throw new Error("Error adding emergency contact");
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error("emergencyContactApi.addContact Error:", error);
      return null;
    }
  },

  deleteContact: async (id: number): Promise<boolean> => {
    try {
      const response = await apiFetch(`${BASE_URL}/emergency-contacts/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Error deleting emergency contact");
      return true;
    } catch (error) {
      console.error("emergencyContactApi.deleteContact Error:", error);
      return false;
    }
  },

  updateContact: async (id: number, contact: Partial<EmergencyContact>): Promise<EmergencyContact | null> => {
    try {
      const response = await apiFetch(`${BASE_URL}/emergency-contacts/${id}`, {
        method: "PUT",
        body: JSON.stringify(contact),
      });
      if (!response.ok) throw new Error("Error updating emergency contact");
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    } catch (error) {
      console.error("emergencyContactApi.updateContact Error:", error);
      return null;
    }
  }
};

import { BASE_URL, apiFetch } from "./base";
import { EmailTemplateParams } from "./types";

export const notificationApi = {
  sendEmail: async (templateParams: EmailTemplateParams): Promise<void> => {
    await apiFetch(`${BASE_URL}/notifications/send-email`, {
      method: "POST",
      body: JSON.stringify(templateParams),
    });
  }
};

export type ReadingType = "HEART_RATE" | "SPO2" | "STEPS" | "SWEAT" | "SLEEP" | "DISTANCE";

export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age?: number;
  heart_rate_min?: number;
  heart_rate_max?: number;
  weekly_steps_goal?: number;
  weekly_calories_goal?: number;
  weekly_active_minutes_goal?: number;
  birthDate?: string;
  lastActiveAt?: string;
  avatar_url?: string;
}

export interface EmergencyContact {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  relationship?: string;
  email: string;
}

export interface EmailTemplateParams {
  to_email: string;
  subject?: string;
  body?: string;
  [key: string]: unknown;
}

export type StagePoint = {
  time: string;
  value: number;
};

export type NightProfile = {
  id: string;
  dayLabel: string;
  badge: string;
  bedtime: string;
  wake: string;
  totalHours: number;
  quality: number;
  deepHours: number;
  deepPercent: number;
  remHours: number;
  awakenings: number;
  focusRisk: "High" | "Low";
  stages: StagePoint[];
};

export type WeeklyDataPoint = {
  id: number;
  day: string;
  hours: number;
  quality: number;
};

export type ComparisonBarPoint = {
  metric: string;
  nightA: number;
  nightB: number;
};

import { HeartRateCard } from "../HeartRateCard";
import { Spo2Card } from "./Spo2Card";

type DashboardMiddleColumnProps = {
  heartRate: number;
  minSafe: number;
  maxSafe: number;
  onReadHeartRate: () => void;
};

export function DashboardMiddleColumn({
  heartRate,
  minSafe,
  maxSafe,
  onReadHeartRate,
}: DashboardMiddleColumnProps) {
  return (
    <div className="flex flex-col gap-4">
      <HeartRateCard
        heartRate={heartRate}
        minSafe={minSafe}
        maxSafe={maxSafe}
        onRefresh={onReadHeartRate}
      />
      <Spo2Card />
    </div>
  );
}

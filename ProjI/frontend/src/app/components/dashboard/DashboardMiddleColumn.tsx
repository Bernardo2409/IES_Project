// app/components/dashboard/DashboardMiddleColumn.tsx
import { HeartRateCard } from "../HeartRateCard";
import { Spo2Card } from "./Spo2Card";
import { getCurrentUserId } from "../../api";

type DashboardMiddleColumnProps = {
  heartRate: number;
  minSafe: number;
  maxSafe: number;
  spo2Metrics: any[]; // Propriedade nova para os dados da DB
};

export function DashboardMiddleColumn({
  heartRate,
  minSafe,
  maxSafe,
  spo2Metrics,
}: DashboardMiddleColumnProps) {
  const userId = getCurrentUserId();

  return (
    <div className="flex flex-col gap-8">
      <HeartRateCard
        heartRate={heartRate}
        minSafe={minSafe}
        maxSafe={maxSafe}
      />
      <Spo2Card metrics={spo2Metrics} />
    </div>
  );
}
// app/components/dashboard/DashboardMiddleColumn.tsx
import { HeartRateCard } from "../HeartRateCard";
import { Spo2Card } from "./Spo2Card";

type DashboardMiddleColumnProps = {
  heartRate: number;
  minSafe: number;
  maxSafe: number;
  onReadHeartRate: () => void;
  spo2Metrics: any[]; // Propriedade nova para os dados do banco
};

export function DashboardMiddleColumn({
  heartRate,
  minSafe,
  maxSafe,
  onReadHeartRate,
  spo2Metrics,
}: DashboardMiddleColumnProps) {
  return (
    <div className="flex flex-col gap-4">
      <HeartRateCard
        heartRate={heartRate}
        minSafe={minSafe}
        maxSafe={maxSafe}
        onRefresh={onReadHeartRate}
      />
      <Spo2Card metrics={spo2Metrics} /> {/* Agora dinâmico */}
    </div>
  );
}
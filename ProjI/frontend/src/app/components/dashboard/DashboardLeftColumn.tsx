// app/components/dashboard/DashboardLeftColumn.tsx
import { DistanceCard } from "./DistanceCard";
import { StatusCard } from "./StatusCard";
import { StepsCard } from "./StepsCard";

type DashboardLeftColumnProps = {
  steps: number; // Propriedade nova para receber dados reais
};

export function DashboardLeftColumn({ steps }: DashboardLeftColumnProps) {
  return (
    <div className="flex flex-col gap-4">
      <StepsCard steps={steps} /> {}
      <DistanceCard />
      <StatusCard />
    </div>
  );
}
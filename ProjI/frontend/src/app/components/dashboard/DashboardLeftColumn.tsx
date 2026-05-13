// app/components/dashboard/DashboardLeftColumn.tsx
import { DistanceCard } from "./DistanceCard";
import { StatusCard } from "./StatusCard";
import { StepsCard } from "./StepsCard";

type DashboardLeftColumnProps = {
  steps: number;
  distance: number;
};

export function DashboardLeftColumn({ steps, distance }: DashboardLeftColumnProps) {
  return (
    <div className="flex flex-col gap-8">
      <StepsCard steps={steps} />
      <DistanceCard distance={distance} />
      <StatusCard />
    </div>
  );
}
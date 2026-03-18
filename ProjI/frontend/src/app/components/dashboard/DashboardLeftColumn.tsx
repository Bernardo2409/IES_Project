import { DistanceCard } from "./DistanceCard";
import { StatusCard } from "./StatusCard";
import { StepsCard } from "./StepsCard";

export function DashboardLeftColumn() {
  return (
    <div className="flex flex-col gap-4">
      <StepsCard />
      <DistanceCard />
      <StatusCard />
    </div>
  );
}

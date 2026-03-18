import { PreviousNightSleepCard } from "./PreviousNightSleepCard";
import { SweatCard } from "./SweatCard";

export function DashboardRightColumn() {
  return (
    <div className="flex flex-col gap-4">
      <PreviousNightSleepCard />
      <SweatCard />
    </div>
  );
}

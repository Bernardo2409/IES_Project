import { PreviousNightSleepCard } from "./PreviousNightSleepCard";
import { SweatCard } from "./SweatCard";

type DashboardRightColumnProps = {
  sleep: any;
  sweatHistory: any[];
};

export function DashboardRightColumn({ sleep, sweatHistory }: DashboardRightColumnProps) {
  return (
    <div className="flex flex-col gap-8">
      <PreviousNightSleepCard sleepData={sleep} />
      <SweatCard history={sweatHistory} />
    </div>
  );
}

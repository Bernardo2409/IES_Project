import { Route, Footprints, Flame } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface WeekData {
  id: number;
  weekKey: string;
  week: string;
  dateRange: string;
  steps: number;
  distance: number;
  calories: number;
  isCurrent: boolean;
}

interface WeeklyListItemProps {
  week: WeekData;
  weeklyGoal: number; // steps/week goal
  isCurrent: boolean;
}

export function WeeklyListItem({ week, weeklyGoal, isCurrent }: WeeklyListItemProps) {
  const progress = Math.min((week.steps / weeklyGoal) * 100, 100);
  const progressRounded = Math.round(progress);

  // Color the progress bar based on how close to goal
  const barColor =
    progressRounded >= 100
      ? "#4ECDC4"
      : progressRounded >= 70
      ? "#707FDD"
      : progressRounded >= 40
      ? "#FFB347"
      : "#f87171";

  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 items-center">

      {/* Left: week label + progress bar */}
      <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 md:pr-6">
        <div className="flex justify-between items-start mb-1">
          <div>
            <h3 className="text-[18px] font-bold text-[#273240]">
              {isCurrent ? "This Week" : week.week}
            </h3>
            <p className="text-[11px] text-[#627B87]">{week.dateRange}</p>
          </div>
          {isCurrent && (
            <Badge className="bg-[#707FDD] hover:bg-[#707FDD] shrink-0">Current</Badge>
          )}
        </div>

        <p className="text-[13px] text-[#627B87] mb-3 mt-2">
          Goal completion:{" "}
          <strong className="text-[#273240]">{progressRounded}%</strong>
        </p>

        <div className="w-full bg-[#707FDD]/10 rounded-full h-2.5 overflow-hidden">
          <div
            className="h-2.5 rounded-full transition-all duration-700"
            style={{ width: `${progress}%`, background: barColor }}
          />
        </div>

        <p className="text-[11px] text-[#627B87] mt-2">
          {week.steps.toLocaleString()} / {(weeklyGoal / 1000).toFixed(0)}k steps
        </p>
      </div>

      {/* Right: 3 stat boxes */}
      <div className="w-full md:w-2/3 grid grid-cols-3 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1">
            <Footprints className="w-4 h-4" />
            <span className="text-[12px] uppercase">Steps</span>
          </div>
          <p className="text-[20px] font-bold text-[#273240]">
            {week.steps >= 1000
              ? `${(week.steps / 1000).toFixed(1)}k`
              : week.steps.toLocaleString()}
          </p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1">
            <Route className="w-4 h-4" />
            <span className="text-[12px] uppercase">Dist</span>
          </div>
          <p className="text-[20px] font-bold text-[#273240]">
            {week.distance} <span className="text-[12px] font-normal">km</span>
          </p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1">
            <Flame className="w-4 h-4" />
            <span className="text-[12px] uppercase">Cals</span>
          </div>
          <p className="text-[20px] font-bold text-[#273240]">
            {week.calories.toLocaleString()}{" "}
            <span className="text-[12px] font-normal">kcal</span>
          </p>
        </div>
      </div>
    </Card>
  );
}
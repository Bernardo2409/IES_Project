import { Route } from "lucide-react";
import { Card } from "../ui/card";

const kmToday = 5.1;
const kmGoal = 7;

export function DistanceCard() {
  const progress = Math.round((kmToday / kmGoal) * 100);

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[176px]">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[14px] font-medium text-[#273240]">Distance</p>
        <Route className="w-4 h-4 text-[#4ECDC4]" />
      </div>
      <p className="text-[28px] font-bold text-[#273240] leading-none">{kmToday} km</p>
      <p className="text-[11px] text-[#627B87] mt-2">{progress}% of daily target</p>
    </Card>
  );
}

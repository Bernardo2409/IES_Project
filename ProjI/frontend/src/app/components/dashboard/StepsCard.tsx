import { Footprints } from "lucide-react";
import { Card } from "../ui/card";

const dailySteps = 6842;
const dailyGoal = 10000;

export function StepsCard() {
  const percent = Math.round((dailySteps / dailyGoal) * 100);

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[176px]">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[14px] font-medium text-[#273240]">Steps</p>
        <Footprints className="w-4 h-4 text-[#707FDD]" />
      </div>
      <p className="text-[28px] font-bold text-[#273240] leading-none">{dailySteps.toLocaleString()}</p>
      <p className="text-[11px] text-[#627B87] mt-2">{percent}% of {dailyGoal.toLocaleString()} goal</p>
    </Card>
  );
}

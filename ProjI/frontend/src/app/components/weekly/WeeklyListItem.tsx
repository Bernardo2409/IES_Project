import { Route, Timer, Activity, Flame } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface WeeklyListItemProps {
  week: any; 
  weeklyGoal: number;
  isCurrent: boolean; 
}

export function WeeklyListItem({ week, weeklyGoal, isCurrent }: WeeklyListItemProps) {
  const progress = Math.min((week.distance / weeklyGoal) * 100, 100);

  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 items-center">
      
      <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-slate-100 pb-4 md:pb-0 md:pr-6">
        <div className="flex justify-between items-center mb-1">
          <h3 className="text-[18px] font-bold text-[#273240]">{week.week}</h3>
          {isCurrent && <Badge className="bg-[#707FDD] hover:bg-[#707FDD]">Current</Badge>}
        </div>
        <p className="text-[13px] text-[#627B87] mb-4">Goal completion: <strong className="text-[#273240]">{Math.round(progress)}%</strong></p>
        
        <div className="w-full bg-[#707FDD]/10 rounded-full h-2.5">
          <div className="bg-[#FFB347] h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <div className="w-full md:w-2/3 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1"><Route className="w-4 h-4"/> <span className="text-[12px] uppercase">Dist</span></div>
          <p className="text-[20px] font-bold text-[#273240]">{week.distance} <span className="text-[12px] font-normal">km</span></p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1"><Timer className="w-4 h-4"/> <span className="text-[12px] uppercase">Pace</span></div>
          <p className="text-[20px] font-bold text-[#273240]">{week.pace}</p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1"><Activity className="w-4 h-4"/> <span className="text-[12px] uppercase">Time</span></div>
          <p className="text-[20px] font-bold text-[#273240]">{week.activeTime}</p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-[#627B87] mb-1"><Flame className="w-4 h-4"/> <span className="text-[12px] uppercase">Cals</span></div>
          <p className="text-[20px] font-bold text-[#273240]">{week.calories}</p>
        </div>
      </div>

    </Card>
  );
}
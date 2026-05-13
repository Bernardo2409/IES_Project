import { Calendar } from "lucide-react";
import { Card } from "../ui/card";

export function WeekByWeekCard({ weeklyData, monthName }: { weeklyData: any[], monthName: string }) {
  // Find the week with the most steps to mark as "best"
  let bestWeekIndex = -1;
  let maxSteps = -1;
  weeklyData.forEach((w, i) => {
    if (w.steps > maxSteps) {
      maxSteps = w.steps;
      bestWeekIndex = i;
    }
  });

  return (
    <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
      <div className="flex items-center gap-2 mb-6 border-b pb-4">
        <Calendar className="w-5 h-5 text-[#FFB347]" />
        <h2 className="text-[18px] font-semibold text-[#273240]">{monthName} Week-by-Week</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {weeklyData.map((week, i) => {
          const isBest = i === bestWeekIndex;
          return (
            <div key={i} className={`p-5 rounded-lg border text-center relative overflow-hidden ${isBest ? 'bg-[#FFB347]/5 border-[#FFB347]/30' : 'bg-slate-50 border-slate-100'}`}>
              {isBest && <div className="absolute top-0 left-0 w-full h-1 bg-[#FFB347]"></div>}
              <p className="font-bold text-[#273240] mb-1">{week.w}</p>
              {isBest && <p className="text-[10px] text-[#FFB347] font-bold uppercase tracking-wider mb-2">Best Week</p>}
              {!isBest && <div className="h-4 mb-2"></div>}

            <div className="space-y-2 text-[13px]">
              <p className="text-[#627B87] flex justify-between px-2"><span>Dist:</span> <span className="font-semibold text-[#707FDD]">{week.dist} km</span></p>
              <p className="text-[#627B87] flex justify-between px-2"><span>Steps:</span> <span className="font-semibold text-[#4ECDC4]">{(week.steps / 1000).toFixed(1)}k</span></p>
              <p className="text-[#627B87] flex justify-between px-2"><span>Sleep:</span> <span className="font-semibold text-[#FFB347]">7.5h</span></p>
            </div>
          </div>
          );
        })}
      </div>
    </Card>
  );
}
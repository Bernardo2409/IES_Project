import { Calendar } from "lucide-react";
import { Card } from "../ui/card";

// HARDCODED DATA FOR PROTOTYPING PURPOSES ONLY (TO BE REMOVED IN THE FUTURE)
const weeksData = [
  { w: "Week 1", dist: "35.0 km", steps: "65k", sleep: "7.2h" },
  { w: "Week 2", dist: "38.5 km", steps: "68k", sleep: "7.4h" },
  { w: "Week 3", dist: "42.0 km", steps: "72k", sleep: "7.8h" },
  { w: "Week 4", dist: "48.5 km", steps: "78k", sleep: "7.9h", best: true },
];

export function WeekByWeekCard() {
  return (
    <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
      <div className="flex items-center gap-2 mb-6 border-b pb-4">
        <Calendar className="w-5 h-5 text-[#FFB347]" />
        <h2 className="text-[18px] font-semibold text-[#273240]">March Week-by-Week</h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {weeksData.map((week, i) => (
          <div key={i} className={`p-5 rounded-lg border text-center relative overflow-hidden ${week.best ? 'bg-[#FFB347]/5 border-[#FFB347]/30' : 'bg-slate-50 border-slate-100'}`}>
            {week.best && <div className="absolute top-0 left-0 w-full h-1 bg-[#FFB347]"></div>}
            <p className="font-bold text-[#273240] mb-1">{week.w}</p>
            {week.best && <p className="text-[10px] text-[#FFB347] font-bold uppercase tracking-wider mb-2">Best Week</p>}
            {!week.best && <div className="h-4 mb-2"></div>}

            <div className="space-y-2 text-[13px]">
              <p className="text-[#627B87] flex justify-between px-2"><span>Dist:</span> <span className="font-semibold text-[#707FDD]">{week.dist}</span></p>
              <p className="text-[#627B87] flex justify-between px-2"><span>Steps:</span> <span className="font-semibold text-[#4ECDC4]">{week.steps}</span></p>
              <p className="text-[#627B87] flex justify-between px-2"><span>Sleep:</span> <span className="font-semibold text-[#FFB347]">{week.sleep}</span></p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
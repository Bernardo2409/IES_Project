import { NavLink } from "react-router-dom";
import { TrendingUp, ArrowRight } from "lucide-react";
import { Card } from "../ui/card";

export function WeeklyPreviewCard() {
  return (
    <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-[#707FDD]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">This Week's Training</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <p className="text-[#627B87] text-[12px] uppercase mb-1">Distance</p>
            <p className="text-[24px] font-bold text-[#273240]">48.5 <span className="text-[14px] font-normal text-[#627B87]">km</span></p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <p className="text-[#627B87] text-[12px] uppercase mb-1">Avg Pace</p>
            <p className="text-[24px] font-bold text-[#707FDD]">5:15</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <p className="text-[#627B87] text-[12px] uppercase mb-1">Active Time</p>
            <p className="text-[24px] font-bold text-[#273240]">5h 20m</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
            <p className="text-[#627B87] text-[12px] uppercase mb-1">Calories</p>
            <p className="text-[24px] font-bold text-[#FFB347]">3,450 <span className="text-[14px] font-normal text-[#627B87]">kcal</span></p>
          </div>
        </div>
      </div>

      <NavLink to="/dashboard/weekly" className="flex items-center justify-between w-full p-4 bg-[#707FDD]/5 border border-[#707FDD]/20 rounded-lg hover:bg-[#707FDD]/10 hover:border-[#707FDD]/40 text-[#5a6acf] transition-all group mt-auto">
        <span className="font-medium text-[14px]">Compare with previous weeks</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </NavLink>
    </Card>
  );
}
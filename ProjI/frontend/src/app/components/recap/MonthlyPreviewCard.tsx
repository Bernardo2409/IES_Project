import { NavLink } from "react-router-dom";
import { Calendar, ArrowRight, Route, Moon } from "lucide-react";
import { Card } from "../ui/card";

export function MonthlyPreviewCard() {
  return (
    <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-6 h-6 text-[#FFB347]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">March Highlights</h2>
        </div>
        
        <div className="space-y-4 mb-8">
          <div className="bg-[#FFB347]/10 p-4 rounded-lg flex items-center gap-4">
            <Route className="w-8 h-8 text-[#e69822]" />
            <div>
              <p className="text-[14px] font-bold text-[#273240]">Epic Run!</p>
              <p className="text-[13px] text-[#627B87]">You conquered <strong className="text-[#e69822]">24.5 km</strong> in a single day (Mar 14).</p>
            </div>
          </div>
          
          <div className="bg-[#4ECDC4]/10 p-4 rounded-lg flex items-center gap-4">
            <Moon className="w-8 h-8 text-[#3ab5ac]" />
            <div>
              <p className="text-[14px] font-bold text-[#273240]">Sleeping Beauty</p>
              <p className="text-[13px] text-[#627B87]">Your best rest was <strong className="text-[#3ab5ac]">8h 45m</strong> of quality sleep (Mar 12).</p>
            </div>
          </div>
        </div>
      </div>

      <NavLink to="/dashboard/monthly" className="flex items-center justify-between w-full p-4 bg-[#FFB347]/5 border border-[#FFB347]/20 rounded-lg hover:bg-[#FFB347]/10 hover:border-[#FFB347]/40 text-[#e69822] transition-all group mt-auto">
        <span className="font-medium text-[14px]">View all monthly stats & evolution</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </NavLink>
    </Card>
  );
}
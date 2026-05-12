import { NavLink } from "react-router-dom";
import { Play, Activity as ActivityIcon } from "lucide-react";
import { Card } from "../ui/card"; 

export function StartActivityBanner() {
  return (
    <Card className="mb-8 p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-r from-[#4ECDC4]/10 to-transparent shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-[#4ECDC4]/20 rounded-full">
          <ActivityIcon className="w-6 h-6 text-[#4ECDC4]" />
        </div>
        <div>
          <h3 className="text-[20px] font-bold text-[#273240]">Ready for a workout?</h3>
          <p className="text-[#627B87] text-[14px]">Start live tracking your run or cycle to record new data.</p>
        </div>
      </div>
      <NavLink 
        to="/dashboard/live-tracker" 
        className="w-full md:w-auto bg-[#4ECDC4] hover:bg-[#3ab5ac] text-white font-bold text-[14px] px-8 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 group"
      >
        <Play className="w-5 h-5 fill-current group-hover:scale-110 transition-transform" />
        START ACTIVITY
      </NavLink>
    </Card>
  );
}
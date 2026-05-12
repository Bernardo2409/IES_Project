import { NavLink } from "react-router-dom";
import { History, ArrowRight } from "lucide-react";
import { Card } from "../ui/card"; 

export function PastReportsBanner() {
  return (
    <Card className="mt-8 p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-r from-[#707FDD]/10 to-transparent shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-[#707FDD]/20 rounded-full">
          <History className="w-6 h-6 text-[#707FDD]" />
        </div>
        <div>
          <h3 className="text-[20px] font-bold text-[#273240]">Past Activity Reports</h3>
          <p className="text-[#627B87] text-[14px]">Review your previous workouts and analyse your long-term progress.</p>
        </div>
      </div>
      <NavLink 
        to="/dashboard/recap" 
        className="w-full md:w-auto bg-[#707FDD] hover:bg-[#5a6acf] text-white font-bold text-[14px] px-8 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 group"
      >
        VIEW REPORTS
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </NavLink>
    </Card>
  );
}
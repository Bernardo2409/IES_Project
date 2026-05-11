import { NavLink } from "react-router-dom";
import { ArrowLeft, Footprints, Timer } from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

import { FunFactsCarousel } from "../components/monthly/FunFactsCarousel";
import { WeekByWeekCard } from "../components/monthly/WeekByWeekCard";

export default function MonthlyRecap() {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10 overflow-x-hidden">
      
      {/* HEADER */}
      <NavLink to="/recap" className="flex items-center gap-2 text-[#627B87] hover:text-[#FFB347] transition-colors w-fit font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Recaps Dashboard
      </NavLink>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold text-[#273240] mb-2">March 2026 Wrapped</h1>
          <p className="text-[#627B87] text-[14px]">Your monthly highlights, fun facts, and detailed stats.</p>
        </div>
        <Badge className="bg-[#FFB347]/10 text-[#e69822] border-[#FFB347]/30 text-[14px] px-4 py-2">
          You were in the Top 10% of active users! 🎉
        </Badge>
      </div>

      <FunFactsCarousel />

      {/* STATS */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        
        <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-6 border-b pb-4">
            <Footprints className="w-5 h-5 text-[#4ECDC4]" />
            <h2 className="text-[18px] font-semibold text-[#273240]">Activity & Movement</h2>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[13px] text-[#627B87] uppercase">Total Steps</p>
                <p className="text-[28px] font-bold text-[#273240]">284,500</p>
              </div>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">↑ +5% vs Feb</Badge>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[13px] text-[#627B87] uppercase">Calories Burned</p>
                <p className="text-[28px] font-bold text-[#273240]">64,200 <span className="text-[14px] font-normal">kcal</span></p>
              </div>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">↑ +8% vs Feb</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center gap-2 mb-6 border-b pb-4">
            <Timer className="w-5 h-5 text-[#707FDD]" />
            <h2 className="text-[18px] font-semibold text-[#273240]">Training Performance</h2>
          </div>
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[13px] text-[#627B87] uppercase">Average Pace</p>
                <p className="text-[28px] font-bold text-[#273240]">5:25 <span className="text-[14px] font-normal">min/km</span></p>
              </div>
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">↑ -22s faster</Badge>
            </div>
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[13px] text-[#627B87] uppercase">Longest Single Run</p>
                <p className="text-[28px] font-bold text-[#273240]">24.5 <span className="text-[14px] font-normal">km</span></p>
              </div>
              <span className="text-[12px] font-medium text-[#FFB347] bg-[#FFB347]/10 px-2 py-1 rounded">Personal Record!</span>
            </div>
          </div>
        </Card>
      </section>

      <section>
        <WeekByWeekCard />
      </section>

    </div>
  );
}
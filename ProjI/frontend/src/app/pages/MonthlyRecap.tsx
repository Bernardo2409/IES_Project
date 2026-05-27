import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, Footprints, Timer, Loader2 } from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

import { FunFactsCarousel } from "../components/monthly/FunFactsCarousel";
import { WeekByWeekCard } from "../components/monthly/WeekByWeekCard";
import { readingApi, getCurrentUserId } from "../api";

function getISOWeekKeyLocal(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${weekNo.toString().padStart(2, "0")}`;
}

export default function MonthlyRecap() {
  const [totalSteps, setTotalSteps] = useState<number | null>(null);
  const [totalDist, setTotalDist] = useState<number | null>(null);
  const [calories, setCalories] = useState<number | null>(null);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const now = new Date();
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  const lastMonthName = startOfLastMonth.toLocaleDateString("en-GB", { month: "long" });
  const lastMonthYear = startOfLastMonth.getFullYear();

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const userId = getCurrentUserId();
        const [stepsRaw, distRaw] = await Promise.all([
          readingApi.getHistory("STEPS", userId, 100000),
          readingApi.getHistory("DISTANCE", userId, 100000),
        ]);

        const monthStepsRaw = stepsRaw.filter((r: any) => {
          const d = new Date(r.measured_at);
          return d >= startOfLastMonth && d <= endOfLastMonth;
        });
        const monthDistRaw = distRaw.filter((r: any) => {
          const d = new Date(r.measured_at);
          return d >= startOfLastMonth && d <= endOfLastMonth;
        });

        const sortedSteps = [...monthStepsRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        const sortedDist = [...monthDistRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());

        // Calculate Monthly Totals
        let mSteps = 0;
        let lastStep = 0;
        sortedSteps.forEach((r: any) => {
          const val = Number(r.value);
          if (val > lastStep) mSteps += (val - lastStep);
          else if (val < lastStep) mSteps += val;
          lastStep = val;
        });

        let mDist = 0;
        let lastDist = 0;
        sortedDist.forEach((r: any) => {
          const val = Number(r.value);
          if (val > lastDist) mDist += (val - lastDist);
          else if (val < lastDist) mDist += val;
          lastDist = val;
        });

        setTotalSteps(mSteps);
        setTotalDist(mDist);
        setCalories(mDist > 0 ? Math.round(mDist * 60) : Math.round(mSteps * 0.04));

        // Group by Week
        const weeksMap: Record<string, { steps: number, dist: number }> = {};
        
        let wLastStep = 0;
        sortedSteps.forEach((r: any) => {
          const key = getISOWeekKeyLocal(new Date(r.measured_at));
          if (!weeksMap[key]) weeksMap[key] = { steps: 0, dist: 0 };
          const val = Number(r.value);
          if (val > wLastStep) weeksMap[key].steps += (val - wLastStep);
          else if (val < wLastStep) weeksMap[key].steps += val;
          wLastStep = val;
        });

        let wLastDist = 0;
        sortedDist.forEach((r: any) => {
          const key = getISOWeekKeyLocal(new Date(r.measured_at));
          if (!weeksMap[key]) weeksMap[key] = { steps: 0, dist: 0 };
          const val = Number(r.value);
          if (val > wLastDist) weeksMap[key].dist += (val - wLastDist);
          else if (val < wLastDist) weeksMap[key].dist += val;
          wLastDist = val;
        });

        const weeklyArr = Object.keys(weeksMap).sort().map((k, i) => ({
          w: `Week ${i + 1}`,
          steps: weeksMap[k].steps,
          dist: parseFloat(weeksMap[k].dist.toFixed(2))
        }));
        
        setWeeklyData(weeklyArr);

      } catch (e) {
        console.error("Failed to load monthly recap data", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-10 overflow-x-hidden">
      
      {/* HEADER */}
      <NavLink to="/dashboard/recap" className="flex items-center gap-2 text-[#627B87] hover:text-[#FFB347] transition-colors w-fit font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Recaps Dashboard
      </NavLink>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold text-[#273240] mb-2">{lastMonthName} {lastMonthYear} Wrapped</h1>
          <p className="text-[#627B87] text-[14px]">Your monthly highlights, fun facts, and detailed stats.</p>
        </div>
        <Badge className="bg-[#FFB347]/10 text-[#e69822] border-[#FFB347]/30 text-[14px] px-4 py-2">
          You were in the Top 10% of active users! 🎉
        </Badge>
      </div>

      <FunFactsCarousel steps={totalSteps || 0} dist={totalDist || 0} />

      {/* STATS */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#707FDD]" />
        </div>
      ) : (
        <>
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
                    <p className="text-[28px] font-bold text-[#273240]">{(totalSteps || 0).toLocaleString()}</p>
                  </div>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Awesome work!</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[13px] text-[#627B87] uppercase">Calories Burned</p>
                    <p className="text-[28px] font-bold text-[#273240]">{(calories || 0).toLocaleString()} <span className="text-[14px] font-normal">kcal</span></p>
                  </div>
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
                    <p className="text-[28px] font-bold text-[#273240]">12:30 <span className="text-[14px] font-normal">min/km</span></p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-[13px] text-[#627B87] uppercase">Total Distance</p>
                    <p className="text-[28px] font-bold text-[#273240]">{(totalDist || 0).toFixed(2)} <span className="text-[14px] font-normal">km</span></p>
                  </div>
                  <span className="text-[12px] font-medium text-[#FFB347] bg-[#FFB347]/10 px-2 py-1 rounded">Personal Record!</span>
                </div>
              </div>
            </Card>
          </section>

          <section>
            <WeekByWeekCard weeklyData={weeklyData} monthName={lastMonthName} />
          </section>
        </>
      )}
    </div>
  );
}
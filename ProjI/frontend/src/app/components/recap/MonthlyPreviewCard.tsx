import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Calendar, ArrowRight, Footprints, Route, Loader2 } from "lucide-react";
import { Card } from "../ui/card";
import { readingApi, getCurrentUserId } from "../../api";

export function MonthlyPreviewCard() {
  const [totalSteps, setTotalSteps] = useState<number | null>(null);
  const [totalDist, setTotalDist] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const userId = getCurrentUserId();

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthName = now.toLocaleDateString("en-GB", { month: "long" });

        const [stepsRaw, distRaw] = await Promise.all([
          readingApi.getHistory("STEPS", userId, 50000),
          readingApi.getHistory("DISTANCE", userId, 50000),
        ]);

        // Filter to current month
        const thisMonthSteps = stepsRaw.filter(
          (r: any) => new Date(r.measured_at) >= startOfMonth
        );
        const thisMonthDist = distRaw.filter(
          (r: any) => new Date(r.measured_at) >= startOfMonth
        );

        // Sort by date ASC to calculate true deltas
        const sortedSteps = [...thisMonthSteps].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        const sortedDist = [...thisMonthDist].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());

        let totalSteps = 0;
        let lastStepVal = 0;
        sortedSteps.forEach((r: any) => {
          const val = Number(r.value);
          if (val > lastStepVal) totalSteps += (val - lastStepVal);
          else if (val < lastStepVal) totalSteps += val;
          lastStepVal = val;
        });

        let totalDist = 0;
        let lastDistVal = 0;
        sortedDist.forEach((r: any) => {
          const val = Number(r.value);
          if (val > lastDistVal) totalDist += (val - lastDistVal);
          else if (val < lastDistVal) totalDist += val;
          lastDistVal = val;
        });

        const maxSteps = totalSteps;
        const maxDist = totalDist;

        setTotalSteps(maxSteps);
        setTotalDist(parseFloat(maxDist.toFixed(2)));
        // Store month name for display (unused state — just kept for reference)
        void monthName;
      } catch (e) {
        console.error("MonthlyPreviewCard error:", e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [userId]);

  const monthLabel = new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-6 h-6 text-[#FFB347]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">{monthLabel} Highlights</h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-28">
            <Loader2 className="w-6 h-6 text-[#FFB347] animate-spin" />
          </div>
        ) : totalSteps === 0 && totalDist === 0 ? (
          <div className="space-y-4 mb-8">
            <p className="text-[#627B87] text-[13px] text-center py-8">
              No data for this month yet. Keep moving! 🚀
            </p>
          </div>
        ) : (
          <div className="space-y-4 mb-8">
            <div className="bg-[#FFB347]/10 p-4 rounded-lg flex items-center gap-4">
              <Footprints className="w-8 h-8 text-[#e69822] shrink-0" />
              <div>
                <p className="text-[14px] font-bold text-[#273240]">Total Steps</p>
                <p className="text-[13px] text-[#627B87]">
                  You've taken{" "}
                  <strong className="text-[#e69822]">
                    {totalSteps !== null ? totalSteps.toLocaleString() : "—"} steps
                  </strong>{" "}
                  this month.
                </p>
              </div>
            </div>

            <div className="bg-[#4ECDC4]/10 p-4 rounded-lg flex items-center gap-4">
              <Route className="w-8 h-8 text-[#3ab5ac] shrink-0" />
              <div>
                <p className="text-[14px] font-bold text-[#273240]">Total Distance</p>
                <p className="text-[13px] text-[#627B87]">
                  You've covered{" "}
                  <strong className="text-[#3ab5ac]">
                    {totalDist !== null ? totalDist : "—"} km
                  </strong>{" "}
                  this month.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <NavLink
        to="/dashboard/monthly"
        className="flex items-center justify-between w-full p-4 bg-[#FFB347]/5 border border-[#FFB347]/20 rounded-lg hover:bg-[#FFB347]/10 hover:border-[#FFB347]/40 text-[#e69822] transition-all group mt-auto"
      >
        <span className="font-medium text-[14px]">View all monthly stats & evolution</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </NavLink>
    </Card>
  );
}
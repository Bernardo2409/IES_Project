import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { TrendingUp, ArrowRight, Loader2 } from "lucide-react";
import { Card } from "../ui/card";
import { readingApi, getCurrentUserId } from "../../api";

function getISOWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

export function WeeklyPreviewCard() {
  const [steps, setSteps] = useState<number | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [calories, setCalories] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const userId = getCurrentUserId();

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      try {
        const currentWeekKey = getISOWeekKey(new Date());
        const [stepsRaw, distRaw] = await Promise.all([
          readingApi.getHistory("STEPS", userId, 50000),
          readingApi.getHistory("DISTANCE", userId, 50000),
        ]);

        // Filter to current week only
        const thisWeekSteps = stepsRaw.filter(
          (r: any) => getISOWeekKey(new Date(r.measured_at)) === currentWeekKey
        );
        const thisWeekDist = distRaw.filter(
          (r: any) => getISOWeekKey(new Date(r.measured_at)) === currentWeekKey
        );

        // Sort by date ASC to calculate true deltas
        const sortedSteps = [...thisWeekSteps].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        const sortedDist = [...thisWeekDist].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());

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

        setSteps(maxSteps);
        setDistance(parseFloat(maxDist.toFixed(2)));
        // 60 kcal/km (avg 70kg person walking) when distance available, else 0.04 kcal/step
        setCalories(maxDist > 0 ? Math.round(maxDist * 60) : Math.round(maxSteps * 0.04));
      } catch (e) {
        console.error("WeeklyPreviewCard error:", e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [userId]);

  const stat = (label: string, value: React.ReactNode, color: string) => (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
      <p className="text-[#627B87] text-[12px] uppercase mb-1">{label}</p>
      <p className={`text-[24px] font-bold ${color}`}>{value}</p>
    </div>
  );

  return (
    <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-[#707FDD]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">This Week's Progress</h2>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-28">
            <Loader2 className="w-6 h-6 text-[#707FDD] animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 mb-8">
            {stat("Steps", steps !== null ? steps.toLocaleString() : "—", "text-[#273240]")}
            {stat(
              "Distance",
              <>
                {distance ?? "—"}{" "}
                <span className="text-[14px] font-normal text-[#627B87]">km</span>
              </>,
              "text-[#273240]"
            )}
            {stat(
              "Est. Calories",
              <>
                {calories !== null ? calories.toLocaleString() : "—"}{" "}
                <span className="text-[14px] font-normal text-[#627B87]">kcal</span>
              </>,
              "text-[#FFB347]"
            )}
            {stat(
              "Goal",
              <>
                {steps !== null ? Math.min(Math.round((steps / 70000) * 100), 100) : 0}
                <span className="text-[14px] font-normal text-[#627B87]">%</span>
              </>,
              "text-[#707FDD]"
            )}
          </div>
        )}
      </div>

      <NavLink
        to="/dashboard/weekly"
        className="flex items-center justify-between w-full p-4 bg-[#707FDD]/5 border border-[#707FDD]/20 rounded-lg hover:bg-[#707FDD]/10 hover:border-[#707FDD]/40 text-[#5a6acf] transition-all group mt-auto"
      >
        <span className="font-medium text-[14px]">Compare with previous weeks</span>
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </NavLink>
    </Card>
  );
}
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  ArrowLeft, Timer, Route, TrendingUp, Activity,
  Flame, Target, BarChart2, List, ChevronDown, Footprints, Loader2
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "../components/ui/dropdown-menu";

import { StatCard } from "../components/weekly/StatCard";
import { WeeklyListItem } from "../components/weekly/WeeklyListItem";
import { readingApi, getCurrentUserId, getAuthenticatedUser, userApi } from "../api";

/** Returns an ISO week string like "2026-W19" for a given Date. */
function getISOWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  // ISO week: Monday = day 1
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

/** Returns Monday of the ISO week for a given week key like "2026-W19". */
function getMondayOfWeek(weekKey: string): Date {
  const [yearStr, wStr] = weekKey.split("-W");
  const year = parseInt(yearStr);
  const week = parseInt(wStr);
  // Jan 4 is always in week 1
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const monday = new Date(jan4.getTime() + (week - 1) * 7 * 86400000);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() || 7) + 1);
  return monday;
}

/** Human-readable label like "May 5 – May 11" */
function weekRangeLabel(weekKey: string): string {
  const monday = getMondayOfWeek(weekKey);
  const sunday = new Date(monday.getTime() + 6 * 86400000);
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
  return `${fmt(monday)} – ${fmt(sunday)}`;
}

interface WeekData {
  id: number;
  weekKey: string;
  week: string;        // label e.g. "Week 1"
  dateRange: string;
  steps: number;
  distance: number;    // km (max accumulated value of the week)
  calories: number;    // estimated from steps: ~0.04 kcal/step
  isCurrent: boolean;
}

export default function WeeklyProgress() {
  const [weeklyData, setWeeklyData] = useState<WeekData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(0);
  const [isChartView, setIsChartView] = useState(true);

  const userId = getCurrentUserId();
  const user = getAuthenticatedUser();
  const initialGoal = user?.weekly_steps_goal ? user.weekly_steps_goal : 70000;
  
  const [weeklyGoal, setWeeklyGoal] = useState(initialGoal);

  // Handle goal change and persist to DB
  const handleGoalChange = async (newGoal: number) => {
    setWeeklyGoal(newGoal);
    try {
      const updatedUser = await userApi.updateUser(userId, { weekly_steps_goal: newGoal });
      if (updatedUser) {
        // Update local storage so Recap and other pages see the new goal immediately
        localStorage.setItem("current_user", JSON.stringify(updatedUser));
      }
    } catch (e) {
      console.error("Failed to update weekly goal", e);
    }
  };

  useEffect(() => {
    async function loadData(showLoading = false) {
      if (showLoading) setIsLoading(true);
      try {
        // Fetch a large amount so we can cover multiple weeks
        const [stepsRaw, distanceRaw] = await Promise.all([
          readingApi.getHistory("STEPS", userId, 50000),
          readingApi.getHistory("DISTANCE", userId, 50000),
        ]);

        // First, sort by date ASC (oldest first) to calculate true deltas
        const sortedSteps = [...stepsRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        const sortedDist = [...distanceRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());

        // Group STEPS by ISO week — sum positive deltas to handle sensor resets
        const stepsMap: Record<string, number> = {};
        let lastStepVal = 0;
        sortedSteps.forEach((r: any) => {
          const key = getISOWeekKey(new Date(r.measured_at));
          if (!stepsMap[key]) stepsMap[key] = 0;
          
          const val = Number(r.value);
          if (val > lastStepVal) {
            stepsMap[key] += (val - lastStepVal);
          } else if (val < lastStepVal) {
            stepsMap[key] += val; // sensor reset
          }
          lastStepVal = val;
        });

        // Group DISTANCE by ISO week — sum positive deltas
        const distMap: Record<string, number> = {};
        let lastDistVal = 0;
        sortedDist.forEach((r: any) => {
          const key = getISOWeekKey(new Date(r.measured_at));
          if (!distMap[key]) distMap[key] = 0;
          
          const val = Number(r.value);
          if (val > lastDistVal) {
            distMap[key] += (val - lastDistVal);
          } else if (val < lastDistVal) {
            distMap[key] += val; // sensor reset
          }
          lastDistVal = val;
        });

        // Merge all week keys
        const allKeys = Array.from(
          new Set([...Object.keys(stepsMap), ...Object.keys(distMap)])
        ).sort().reverse(); // most recent first

        if (allKeys.length === 0) {
          setWeeklyData([]);
          return;
        }

        const currentWeekKey = getISOWeekKey(new Date());

        const built: WeekData[] = allKeys.map((key, idx) => {
          const steps = stepsMap[key] ?? 0;
          const distance = parseFloat((distMap[key] ?? 0).toFixed(2));
          // Calorie estimate: 60 kcal/km walking (avg 70kg person) when distance available,
          // fallback to 0.04 kcal/step (≈ 80 kcal/2000 steps, standard fitness tracker estimate)
          const calories = distance > 0
            ? Math.round(distance * 60)
            : Math.round(steps * 0.04);
          return {
            id: idx,
            weekKey: key,
            week: idx === 0
              ? "This Week"
              : idx === 1
              ? "Last Week"
              : `Week −${idx}`,
            dateRange: weekRangeLabel(key),
            steps,
            distance,
            calories,
            isCurrent: key === currentWeekKey,
          };
        });

        setWeeklyData(built);
        setSelectedId(0); // default to most recent week
      } catch (err) {
        console.error("WeeklyProgress: failed to load data", err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData(true);

    // Refresh every 30s so the weekly totals stay current as the sensor accumulates data.
    // No loading spinner on background refreshes.
    const interval = setInterval(() => loadData(false), 30_000);
    return () => clearInterval(interval);
  }, [userId]);

  const currentWeek = weeklyData.find((w) => w.id === selectedId) ?? weeklyData[0];
  const prevWeek = currentWeek
    ? weeklyData.find((w) => w.id === currentWeek.id + 1)
    : undefined;

  function stepsComparison(): { label: string; better: boolean | null } {
    if (!prevWeek || currentWeek?.id === weeklyData[weeklyData.length - 1]?.id) {
      return { label: "-", better: null };
    }
    const diff = (currentWeek?.steps ?? 0) - prevWeek.steps;
    const sign = diff >= 0 ? "+" : "";
    return { label: `${sign}${diff.toLocaleString()} steps`, better: diff >= 0 };
  }

  function distComparison(): { label: string; better: boolean | null } {
    if (!prevWeek || currentWeek?.id === weeklyData[weeklyData.length - 1]?.id) {
      return { label: "-", better: null };
    }
    const diff = parseFloat(((currentWeek?.distance ?? 0) - prevWeek.distance).toFixed(2));
    const sign = diff >= 0 ? "+" : "";
    return { label: `${sign}${diff} km`, better: diff >= 0 };
  }

  function calComparison(): { label: string; better: boolean | null } {
    if (!prevWeek || currentWeek?.id === weeklyData[weeklyData.length - 1]?.id) {
      return { label: "-", better: null };
    }
    const diff = (currentWeek?.calories ?? 0) - prevWeek.calories;
    const sign = diff >= 0 ? "+" : "";
    return { label: `${sign}${diff.toLocaleString()} kcal`, better: diff >= 0 };
  }

  const sc = stepsComparison();
  const dc = distComparison();
  const cc = calComparison();

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <NavLink
        to="/dashboard/recap"
        className="flex items-center gap-2 text-[#627B87] hover:text-[#707FDD] transition-colors w-fit font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Recaps Dashboard
      </NavLink>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-[32px] font-bold text-[#273240] mb-2">Weekly Evolution</h1>
          <p className="text-[#627B87] text-[14px]">
            Track your progress week by week — real data from your sensors.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Chart / List toggle */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setIsChartView(true)}
              className={`px-4 py-1.5 rounded-md text-[13px] font-semibold flex items-center gap-2 transition-all ${isChartView ? "bg-white shadow-sm text-[#707FDD]" : "text-[#627B87] hover:text-[#273240]"}`}
            >
              <BarChart2 className="w-4 h-4" /> Chart
            </button>
            <button
              onClick={() => setIsChartView(false)}
              className={`px-4 py-1.5 rounded-md text-[13px] font-semibold flex items-center gap-2 transition-all ${!isChartView ? "bg-white shadow-sm text-[#707FDD]" : "text-[#627B87] hover:text-[#273240]"}`}
            >
              <List className="w-4 h-4" /> List
            </button>
          </div>

          {/* Weekly goal selector */}
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
              <Badge className="bg-[#707FDD]/10 text-[#707FDD] border-[#707FDD]/30 text-[14px] px-4 py-2 flex items-center gap-2 hover:bg-[#707FDD]/20 transition-colors cursor-pointer">
                <Target className="w-4 h-4" />
                Goal: {(weeklyGoal / 1000).toFixed(0)}k steps/week{" "}
                <ChevronDown className="w-3 h-3 opacity-70 ml-1" />
              </Badge>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {[50000, 60000, 70000, 80000, 100000].map((g) => (
                <DropdownMenuItem
                  key={g}
                  onClick={() => handleGoalChange(g)}
                  className="cursor-pointer font-medium"
                >
                  {(g / 1000).toFixed(0)}k steps / week
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Loading state ── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 gap-3">
          <Loader2 className="w-8 h-8 text-[#707FDD] animate-spin" />
          <p className="text-[#627B87] text-[14px]">Loading your weekly data…</p>
        </div>
      ) : weeklyData.length === 0 ? (
        <Card className="p-12 text-center border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <Footprints className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-[#273240] font-semibold mb-1">No data yet</p>
          <p className="text-[#627B87] text-[13px]">
            Start moving and your weekly stats will appear here automatically.
          </p>
        </Card>
      ) : isChartView ? (

        /* ── CHART VIEW ── */
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-[#707FDD]" />
              <h2 className="text-[18px] font-semibold text-[#273240]">Steps Build-up</h2>
            </div>
            <p className="text-[13px] text-[#627B87] mb-8">
              Click a bar to see that week's stats. Goal: {(weeklyGoal / 1000).toFixed(0)}k steps/week.
            </p>

            <div className="flex items-end justify-between h-56 gap-2 sm:gap-4 mt-6">
              {/* Show up to 6 most recent weeks, oldest first for left-to-right progression */}
              {[...weeklyData].slice(0, 6).reverse().map((w) => {
                const isSelected = selectedId === w.id;
                const barHeight = Math.min((w.steps / weeklyGoal) * 100, 100);

                return (
                  <div
                    key={w.id}
                    onClick={() => setSelectedId(w.id)}
                    className="flex flex-col items-center flex-1 cursor-pointer group h-full justify-end"
                  >
                    {/* Tooltip */}
                    <div
                      className={`mb-2 px-2 py-1 bg-[#273240] text-white text-[10px] rounded transition-opacity duration-300 text-center whitespace-nowrap ${isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                    >
                      {w.steps.toLocaleString()} steps
                    </div>
                    {/* Bar */}
                    <div
                      className={`w-full max-w-[60px] relative flex justify-center items-end h-full rounded-t-md overflow-hidden border-b-2 border-slate-200 transition-colors duration-300 ${isSelected ? "bg-[#707FDD]/15" : "bg-[#707FDD]/5 group-hover:bg-[#707FDD]/10"}`}
                    >
                      <div
                        className={`w-full rounded-t-md transition-all duration-500 ease-out ${isSelected ? "bg-[#707FDD] shadow-[0_0_15px_rgba(112,127,221,0.4)]" : "bg-[#707FDD]/40 group-hover:bg-[#707FDD]/60"}`}
                        style={{ height: `${barHeight}%` }}
                      />
                    </div>
                    <p className={`mt-3 text-[12px] font-bold transition-colors text-center ${isSelected ? "text-[#707FDD]" : "text-[#627B87]"}`}>
                      {w.isCurrent ? "This Week" : w.week}
                    </p>
                    {!w.isCurrent && (
                      <p className="text-[10px] text-slate-400 text-center hidden sm:block">
                        {w.dateRange}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Stats for selected week */}
          {currentWeek && (
            <div>
              <h3 className="text-[20px] font-bold text-[#273240] mb-1">
                Stats for{" "}
                <span className="text-[#707FDD]">{currentWeek.isCurrent ? "This Week" : currentWeek.week}</span>
              </h3>
              <p className="text-[13px] text-[#627B87] mb-4">{currentWeek.dateRange}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard
                  title="Steps"
                  value={currentWeek.steps.toLocaleString()}
                  comparison={sc.label}
                  isBetter={sc.better}
                  icon={<Footprints className="w-5 h-5 text-[#707FDD]" />}
                />
                <StatCard
                  title="Distance"
                  value={currentWeek.distance}
                  unit="km"
                  comparison={dc.label}
                  isBetter={dc.better}
                  icon={<Route className="w-5 h-5 text-[#4ECDC4]" />}
                />
                <StatCard
                  title="Est. Calories"
                  value={currentWeek.calories.toLocaleString()}
                  unit="kcal"
                  comparison={cc.label}
                  isBetter={cc.better}
                  icon={<Flame className="w-5 h-5 text-[#FFB347]" />}
                />
              </div>
            </div>
          )}
        </div>

      ) : (

        /* ── LIST VIEW ── */
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {weeklyData.slice(0, 8).map((w, index) => (
            <WeeklyListItem
              key={w.weekKey}
              week={w}
              weeklyGoal={weeklyGoal}
              isCurrent={index === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
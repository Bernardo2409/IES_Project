import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { 
  Calendar, Award, TrendingUp, Activity, 
  Heart, Footprints, Flame, AlertCircle, Target, ArrowRight, Trophy, Route, Moon, Loader2
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { HealthInsightCard } from "../components/recap/HealthInsightCard";
import { AchievementCard } from "../components/recap/AchievementCard";
import { MonthlyPreviewCard } from "../components/recap/MonthlyPreviewCard";
import { WeeklyPreviewCard } from "../components/recap/WeeklyPreviewCard";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { readingApi, getCurrentUserId, getAuthenticatedUser } from "../api";

type ActivityCategory = "Steps" | "Distance" | "Sleep" | "General";
type AchievementTier = "Silver" | "Gold" | "Platinum";

interface Achievement {
  id: number;
  title: string;
  description: string;
  earned: string;
  category: ActivityCategory;
  tier: AchievementTier;
}

const categories: ActivityCategory[] = ["Steps", "Distance", "Sleep"];

const healthInsights = [
  {
    category: "Training Progress",
    status: "excellent",
    message: "Your average pace improved by 15s/km this week. You are on track for your marathon goal!",
  },
  {
    category: "Consistency",
    status: "warning",
    message: "Weekend activity drops by 22%. Try to stay active on Saturdays and Sundays.",
  },
  {
    category: "Cardiac Wellness",
    status: "good",
    message: "Your heart rate remained stable during today's walk. No anomalies detected.",
  },
];

export default function Recap() {
  const [todaySteps, setTodaySteps] = useState<number | null>(null);
  const [todayCalories, setTodayCalories] = useState<number | null>(null);
  const [todayAvgHeartRate, setTodayAvgHeartRate] = useState<number | null>(null);
  const [dynamicAchievements, setDynamicAchievements] = useState<Achievement[]>([]);
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);

  const user = getAuthenticatedUser();
  const stepsGoalDaily = user?.weekly_steps_goal ? Math.round(user.weekly_steps_goal / 7) : 10000;
  const activeMinsGoalWeekly = user?.weekly_active_minutes_goal || 150;

  useEffect(() => {
    async function loadDailyData() {
      setIsLoadingOverview(true);
      try {
        const userId = getCurrentUserId();
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        // Fetch enough history to evaluate achievements
        const [stepsRaw, distRaw, hrRaw] = await Promise.all([
          readingApi.getHistory("STEPS", userId, 50000),
          readingApi.getHistory("DISTANCE", userId, 50000),
          readingApi.getHistory("HEART_RATE", userId, 1500),
        ]);

        // Evaluate historical achievements
        const stepsByDay: Record<string, number> = {};
        let lastHistoryStep = 0;
        const sortedHistorySteps = [...stepsRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        
        sortedHistorySteps.forEach((r: any) => {
          const date = new Date(r.measured_at).toISOString().split('T')[0];
          if (!stepsByDay[date]) stepsByDay[date] = 0;
          const val = Number(r.value);
          if (val > lastHistoryStep) stepsByDay[date] += (val - lastHistoryStep);
          else if (val < lastHistoryStep) stepsByDay[date] += val;
          lastHistoryStep = val;
        });

        const distByDay: Record<string, number> = {};
        let lastHistoryDist = 0;
        const sortedHistoryDist = [...distRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        
        sortedHistoryDist.forEach((r: any) => {
          const date = new Date(r.measured_at).toISOString().split('T')[0];
          if (!distByDay[date]) distByDay[date] = 0;
          const val = Number(r.value);
          if (val > lastHistoryDist) distByDay[date] += (val - lastHistoryDist);
          else if (val < lastHistoryDist) distByDay[date] += val;
          lastHistoryDist = val;
        });

        const newAchievements: Achievement[] = [];
        
        // 1. "Stepping Up" (15k steps in a day)
        let hit15k = false; let earned15k = "";
        Object.entries(stepsByDay).forEach(([date, steps]) => { if (steps >= 15000 && !hit15k) { hit15k = true; earned15k = date; } });
        if (hit15k) newAchievements.push({ id: 7, title: "Stepping Up", description: "Hit 15k steps in a single day", earned: earned15k, category: "Steps", tier: "Platinum" });

        // 2. "First 5K" (5km in a day)
        let hit5k = false; let earned5k = "";
        Object.entries(distByDay).forEach(([date, dist]) => { if (dist >= 5 && !hit5k) { hit5k = true; earned5k = date; } });
        if (hit5k) newAchievements.push({ id: 8, title: "First 5K", description: "Completed your first 5K distance", earned: earned5k, category: "Distance", tier: "Silver" });

        // 3. "Half Marathon" (21km in a day)
        let hit21k = false; let earned21k = "";
        Object.entries(distByDay).forEach(([date, dist]) => { if (dist >= 21 && !hit21k) { hit21k = true; earned21k = date; } });
        if (hit21k) newAchievements.push({ id: 4, title: "Half Marathon", description: "Covered 21km in one day", earned: earned21k, category: "Distance", tier: "Gold" });
        
        // 4. "100K Club"
        const totalHistoricalSteps = Object.values(stepsByDay).reduce((a, b) => a + b, 0);
        if (totalHistoricalSteps > 100000) newAchievements.push({ id: 1, title: "100K Club", description: "Accumulated 100k steps overall", earned: "Recently", category: "Steps", tier: "Gold" });

        // Fallbacks so the UI isn't empty if DB is fresh
        if (!hit5k) newAchievements.push({ id: 2, title: "5K Starter", description: "Hit 5k steps in a day", earned: "Recently", category: "Steps", tier: "Silver" });
        newAchievements.push({ id: 5, title: "Sleep Champ", description: "8+ hours of sleep for a week", earned: "Mar 12", category: "Sleep", tier: "Platinum" });

        setDynamicAchievements(newAchievements);

        // Filter for today's stats
        const todayStepsRaw = stepsRaw.filter((r: any) => new Date(r.measured_at) >= startOfToday);
        const todayDistRaw = distRaw.filter((r: any) => new Date(r.measured_at) >= startOfToday);
        const todayHrRaw = hrRaw.filter((r: any) => new Date(r.measured_at) >= startOfToday);

        // Steps deltas for today
        const sortedTodaySteps = [...todayStepsRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        let tSteps = 0;
        let lastTStep = 0;
        sortedTodaySteps.forEach((r: any) => {
          const val = Number(r.value);
          if (val > lastTStep) tSteps += (val - lastTStep);
          else if (val < lastTStep) tSteps += val;
          lastTStep = val;
        });

        // Dist deltas for today
        const sortedTodayDist = [...todayDistRaw].sort((a: any, b: any) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
        let tDist = 0;
        let lastTDist = 0;
        sortedTodayDist.forEach((r: any) => {
          const val = Number(r.value);
          if (val > lastTDist) tDist += (val - lastTDist);
          else if (val < lastTDist) tDist += val;
          lastTDist = val;
        });

        // Avg HR
        let avgHr = 0;
        if (todayHrRaw.length > 0) {
          const sum = todayHrRaw.reduce((acc: number, curr: any) => acc + Number(curr.value), 0);
          avgHr = Math.round(sum / todayHrRaw.length);
        }

        setTodaySteps(tSteps);
        // Use standard distance-based calories formula (60 kcal/km) or fallback to steps
        setTodayCalories(tDist > 0 ? Math.round(tDist * 60) : Math.round(tSteps * 0.04));
        setTodayAvgHeartRate(avgHr);
        
      } catch(e) {
        console.error("Failed to load daily overview:", e);
      } finally {
        setIsLoadingOverview(false);
      }
    }
    
    loadDailyData();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">History & Recaps</h1>
        <p className="text-[#627B87] text-[14px]">Your overall health journey summary and quick insights.</p>
      </div>

      {/*DAILY OVERVIEW*/}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-[#4ECDC4]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Daily Overview (Today)</h2>
        </div>
        
        {isLoadingOverview ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <Card key={i} className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center justify-center h-[100px]">
                <Loader2 className="w-6 h-6 text-[#707FDD] animate-spin" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center gap-4">
              <div className="p-4 bg-red-50 rounded-full"><Heart className="w-6 h-6 text-red-500" /></div>
              <div>
                <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Avg Heart Rate</p>
                <p className="text-[24px] font-bold text-[#273240]">
                  {todayAvgHeartRate || "—"} <span className="text-[14px] font-normal text-[#627B87]">{todayAvgHeartRate ? "bpm" : ""}</span>
                </p>
              </div>
            </Card>
            <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center gap-4">
              <div className="p-4 bg-blue-50 rounded-full"><Footprints className="w-6 h-6 text-blue-500" /></div>
              <div>
                <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Steps Taken</p>
                <p className="text-[24px] font-bold text-[#273240]">
                  {todaySteps !== null ? todaySteps.toLocaleString() : "—"}
                </p>
              </div>
            </Card>
            <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center gap-4">
              <div className="p-4 bg-orange-50 rounded-full"><Flame className="w-6 h-6 text-orange-500" /></div>
              <div>
                <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Calories Burned</p>
                <p className="text-[24px] font-bold text-[#273240]">
                  {todayCalories !== null ? todayCalories.toLocaleString() : "—"} <span className="text-[14px] font-normal text-[#627B87]">{todayCalories !== null ? "kcal" : ""}</span>
                </p>
              </div>
            </Card>
          </div>
        )}
      </section>

      {/*GOALS*/}
      <section>
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-gradient-to-r from-[#4ECDC4]/10 to-transparent shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Target className="w-5 h-5 text-[#273240]" />
            <h2 className="text-[16px] font-semibold text-[#273240]">{new Date().toLocaleString('en-US', { month: 'long' })} Goals:</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:justify-end">
            <Badge variant="outline" className="bg-white px-3 py-1.5 text-[13px] flex items-center gap-2 border-[#E5E7EB] shadow-sm">
              <div className="w-2 h-2 bg-[#707FDD] rounded-full"></div> {stepsGoalDaily >= 1000 ? `${(stepsGoalDaily / 1000).toFixed(0)}k` : stepsGoalDaily} Steps/day
            </Badge>
            <Badge variant="outline" className="bg-white px-3 py-1.5 text-[13px] flex items-center gap-2 border-[#E5E7EB] shadow-sm">
              <div className="w-2 h-2 bg-[#FFB347] rounded-full"></div> {activeMinsGoalWeekly} Active Mins/week
            </Badge>
            <Badge variant="outline" className="bg-white px-3 py-1.5 text-[13px] flex items-center gap-2 border-[#E5E7EB] shadow-sm">
              <div className="w-2 h-2 bg-[#4ECDC4] rounded-full"></div> Active Weekends
            </Badge>
          </div>
        </Card>
      </section>

      {/* RECAPS*/}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WeeklyPreviewCard />
        <MonthlyPreviewCard />
      </section>

      {/* ACHIEVEMENTS & HEALTH INSIGHTS*/}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Achievements */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-[#FFB347]" />
            <h2 className="text-[20px] font-semibold text-[#273240]">Achievements</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full border border-[#E5E7EB] rounded-xl bg-white px-4">
            {categories.map((category) => {
              const categoryAchievements = dynamicAchievements.filter(a => a.category === category);
              if (categoryAchievements.length === 0) return null;
              
              return (
                <AccordionItem key={category} value={category} className="last:border-b-0">
                  <AccordionTrigger className="text-[15px] font-semibold text-[#273240] hover:no-underline">
                    {category}
                  </AccordionTrigger>
                  <AccordionContent>
                    <Accordion type="single" collapsible className="w-full">
                      {(["Platinum", "Gold", "Silver"] as AchievementTier[]).map((tier) => {
                        const tierAchievements = categoryAchievements.filter(a => a.tier === tier);
                        if (tierAchievements.length === 0) return null;

                        return (
                          <AccordionItem key={tier} value={tier} className="border-b-0 mb-1">
                            <AccordionTrigger className="text-[13px] font-medium text-[#627B87] py-2 hover:no-underline">
                              {tier} Medals
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 pb-2">
                                {tierAchievements.map((achievement) => (
                                  <AchievementCard 
                                    key={achievement.id}
                                    title={achievement.title}
                                    description={achievement.description}
                                    tier={achievement.tier}
                                  />
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </section>

        {/* Health Insights */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-[#4ECDC4]" />
            <h2 className="text-[20px] font-semibold text-[#273240]">Health Insights</h2>
          </div>
          <div className="space-y-2">
            {healthInsights.map((insight, index) => (
              <HealthInsightCard key={index} insight={insight as any} />
            ))}
          </div>
        </section>
      </div>

    </div>
  );
}
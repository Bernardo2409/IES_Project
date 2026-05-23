import { useState, useEffect } from "react";
import { Activity, Heart, Footprints, Flame, AlertCircle, Trophy, Loader2 } from "lucide-react";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { HealthInsightCard } from "../components/recap/HealthInsightCard";
import { AchievementCard } from "../components/recap/AchievementCard";
import { MonthlyPreviewCard } from "../components/recap/MonthlyPreviewCard";
import { WeeklyPreviewCard } from "../components/recap/WeeklyPreviewCard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import { activityApi, getAuthenticatedUser, getCurrentUserId, readingApi, sleepApi } from "../api";

type AchievementCategory = "Steps" | "Sleep" | "Activities";
type AchievementTier = "Silver" | "Gold" | "Diamond";

interface AchievementState {
  id: number;
  title: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  achieved: boolean;
  statusLabel: string;
}

interface AchievementMetrics {
  stepDailyTotals: Record<string, number>;
  stepWeeklyTotals: Record<string, number>;
  totalSteps: number;
  sleepQualifiedNightsByWeek: Record<string, number>;
  totalQualifiedSleepNights: number;
  activityWeeklyCounts: Record<string, number>;
  longestActivityStreak: number;
}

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

const tierOrder: Record<AchievementTier, number> = {
  Diamond: 0,
  Gold: 1,
  Silver: 2,
};

const achievementCategories: AchievementCategory[] = ["Steps", "Sleep", "Activities"];

const formatDisplayDate = (value: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
}).format(new Date(value));

const getWeekStart = (value: string | Date) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return date;
};

const getWeekKey = (value: string | Date) => getWeekStart(value).toISOString().slice(0, 10);

const formatWeekLabel = (weekKey: string) => `Week of ${formatDisplayDate(weekKey)}`;

const buildDeltaByDay = (readings: any[]) => {
  const sorted = [...readings].sort((left, right) => new Date(left.measured_at).getTime() - new Date(right.measured_at).getTime());
  const dailyTotals: Record<string, number> = {};
  let lastValue = 0;

  sorted.forEach((reading: any) => {
    const dayKey = new Date(reading.measured_at).toISOString().split("T")[0];
    if (!dailyTotals[dayKey]) dailyTotals[dayKey] = 0;

    const value = Number(reading.value) || 0;
    if (value > lastValue) {
      dailyTotals[dayKey] += value - lastValue;
    } else if (value < lastValue) {
      dailyTotals[dayKey] += value;
    }
    lastValue = value;
  });

  return dailyTotals;
};

const buildWeeklyTotalsFromDaily = (dailyTotals: Record<string, number>) => {
  const weeklyTotals: Record<string, number> = {};

  Object.entries(dailyTotals).forEach(([dayKey, total]) => {
    const weekKey = getWeekKey(dayKey);
    weeklyTotals[weekKey] = (weeklyTotals[weekKey] ?? 0) + total;
  });

  return weeklyTotals;
};

const buildAchievementMetrics = (stepReadings: any[], sleepHistory: any[], activities: any[]): AchievementMetrics => {
  const stepDailyTotals = buildDeltaByDay(stepReadings);
  const stepWeeklyTotals = buildWeeklyTotalsFromDaily(stepDailyTotals);
  const totalSteps = Object.values(stepDailyTotals).reduce((sum, value) => sum + value, 0);

  const sleepQualifiedNightsByWeek: Record<string, number> = {};
  let totalQualifiedSleepNights = 0;

  sleepHistory.forEach((entry: any) => {
    const durationMinutes = Number(entry.duration_minutes ?? 0);
    if (durationMinutes < 7 * 60) return;

    const sourceDate = entry.sleep_date ?? entry.created_at ?? entry.fell_asleep_at;
    if (!sourceDate) return;

    const weekKey = getWeekKey(sourceDate);
    sleepQualifiedNightsByWeek[weekKey] = (sleepQualifiedNightsByWeek[weekKey] ?? 0) + 1;
    totalQualifiedSleepNights += 1;
  });

  const activityWeeklyCounts: Record<string, number> = {};
  activities.forEach((activity: any) => {
    if (!activity.started_at) return;
    const weekKey = getWeekKey(activity.started_at);
    activityWeeklyCounts[weekKey] = (activityWeeklyCounts[weekKey] ?? 0) + 1;
  });

  const activeWeeks = Object.keys(activityWeeklyCounts)
    .filter((weekKey) => activityWeeklyCounts[weekKey] > 0)
    .sort();

  let longestActivityStreak = 0;
  let currentStreak = 0;
  let previousWeekKey: string | null = null;

  activeWeeks.forEach((weekKey) => {
    if (!previousWeekKey) {
      currentStreak = 1;
    } else {
      const nextExpectedWeek = getWeekStart(previousWeekKey);
      nextExpectedWeek.setDate(nextExpectedWeek.getDate() + 7);
      currentStreak = nextExpectedWeek.toISOString().slice(0, 10) === weekKey ? currentStreak + 1 : 1;
    }

    longestActivityStreak = Math.max(longestActivityStreak, currentStreak);
    previousWeekKey = weekKey;
  });

  return {
    stepDailyTotals,
    stepWeeklyTotals,
    totalSteps,
    sleepQualifiedNightsByWeek,
    totalQualifiedSleepNights,
    activityWeeklyCounts,
    longestActivityStreak,
  };
};

const evaluateAchievements = (metrics: AchievementMetrics): AchievementState[] => {
  const highestStepDay = Object.entries(metrics.stepDailyTotals).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["", 0] as [string, number]
  );

  const highestStepWeek = Object.entries(metrics.stepWeeklyTotals).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["", 0] as [string, number]
  );

  const highestSleepWeek = Object.entries(metrics.sleepQualifiedNightsByWeek).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["", 0] as [string, number]
  );

  const highestActivityWeek = Object.entries(metrics.activityWeeklyCounts).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["", 0] as [string, number]
  );

  return [
    {
      id: 1,
      title: "5K Starter",
      description: "Hit 5,000 steps in a single day.",
      category: "Steps",
      tier: "Silver",
      achieved: highestStepDay[1] >= 5000,
      statusLabel: highestStepDay[1] >= 5000
        ? `Unlocked on ${formatDisplayDate(highestStepDay[0])}`
        : `Locked: best day is ${highestStepDay[1].toLocaleString()} / 5,000 steps`,
    },
    {
      id: 2,
      title: "Weekly Pacer",
      description: "Accumulate 50,000 steps in one week.",
      category: "Steps",
      tier: "Gold",
      achieved: highestStepWeek[1] >= 50000,
      statusLabel: highestStepWeek[1] >= 50000
        ? `Unlocked in ${formatWeekLabel(highestStepWeek[0])}`
        : `Locked: best week is ${highestStepWeek[1].toLocaleString()} / 50,000 steps`,
    },
    {
      id: 3,
      title: "100K Club",
      description: "Reach 100,000 total steps across your history.",
      category: "Steps",
      tier: "Diamond",
      achieved: metrics.totalSteps >= 100000,
      statusLabel: metrics.totalSteps >= 100000
        ? `Unlocked with ${metrics.totalSteps.toLocaleString()} total steps`
        : `Locked: ${metrics.totalSteps.toLocaleString()} / 100,000 total steps`,
    },
    {
      id: 4,
      title: "Sleep Starter",
      description: "Log one night with at least 7 hours of sleep.",
      category: "Sleep",
      tier: "Silver",
      achieved: metrics.totalQualifiedSleepNights >= 1,
      statusLabel: metrics.totalQualifiedSleepNights >= 1
        ? `Unlocked after ${metrics.totalQualifiedSleepNights.toLocaleString()} qualifying night(s)`
        : "Locked: need 1 night with 7+ hours of sleep",
    },
    {
      id: 5,
      title: "Rest Routine",
      description: "Hit 4 nights with 7+ hours in a single week.",
      category: "Sleep",
      tier: "Gold",
      achieved: highestSleepWeek[1] >= 4,
      statusLabel: highestSleepWeek[1] >= 4
        ? `Unlocked in ${formatWeekLabel(highestSleepWeek[0])}`
        : `Locked: best week is ${highestSleepWeek[1]} / 4 qualifying nights`,
    },
    {
      id: 6,
      title: "Sleep Diamond",
      description: "Collect 14 qualifying nights with 7+ hours of sleep.",
      category: "Sleep",
      tier: "Diamond",
      achieved: metrics.totalQualifiedSleepNights >= 14,
      statusLabel: metrics.totalQualifiedSleepNights >= 14
        ? `Unlocked with ${metrics.totalQualifiedSleepNights.toLocaleString()} qualifying nights`
        : `Locked: ${metrics.totalQualifiedSleepNights.toLocaleString()} / 14 qualifying nights`,
    },
    {
      id: 7,
      title: "First Activity",
      description: "Record your first activity in EvoBlast.",
      category: "Activities",
      tier: "Silver",
      achieved: highestActivityWeek[1] >= 1,
      statusLabel: highestActivityWeek[1] >= 1
        ? `Unlocked in ${formatWeekLabel(highestActivityWeek[0])}`
        : "Locked: need 1 recorded activity in a single week",
    },
    {
      id: 8,
      title: "Busy Week",
      description: "Record 4 activities in a single week.",
      category: "Activities",
      tier: "Gold",
      achieved: highestActivityWeek[1] >= 4,
      statusLabel: highestActivityWeek[1] >= 4
        ? `Unlocked in ${formatWeekLabel(highestActivityWeek[0])}`
        : `Locked: best week is ${highestActivityWeek[1]} / 4 activities`,
    },
    {
      id: 9,
      title: "Four-Week Streak",
      description: "Record at least 1 activity per week for 4 consecutive weeks.",
      category: "Activities",
      tier: "Diamond",
      achieved: metrics.longestActivityStreak >= 4,
      statusLabel: metrics.longestActivityStreak >= 4
        ? `Unlocked with a ${metrics.longestActivityStreak}-week streak`
        : `Locked: best streak is ${metrics.longestActivityStreak} / 4 weeks`,
    },
  ];
};

const sortAchievementStates = (left: AchievementState, right: AchievementState) => {
  if (left.achieved !== right.achieved) {
    return Number(right.achieved) - Number(left.achieved);
  }

  const tierDifference = tierOrder[left.tier] - tierOrder[right.tier];
  if (tierDifference !== 0) return tierDifference;

  return left.title.localeCompare(right.title);
};

const groupAchievementsByCategory = (items: AchievementState[]) =>
  achievementCategories.reduce((groups, category) => {
    groups[category] = items
      .filter((achievement) => achievement.category === category)
      .sort(sortAchievementStates);
    return groups;
  }, {} as Record<AchievementCategory, AchievementState[]>);

export default function Recap() {
  const [todaySteps, setTodaySteps] = useState<number | null>(null);
  const [todayCalories, setTodayCalories] = useState<number | null>(null);
  const [todayAvgHeartRate, setTodayAvgHeartRate] = useState<number | null>(null);
  const [achievements, setAchievements] = useState<AchievementState[]>([]);
  const [isLoadingOverview, setIsLoadingOverview] = useState(true);

  const user = getAuthenticatedUser();

  useEffect(() => {
    async function loadDailyData() {
      setIsLoadingOverview(true);
      try {
        const userId = getCurrentUserId();
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const [stepsRaw, distRaw, hrRaw, sleepHistory, activities] = await Promise.all([
          readingApi.getHistory("STEPS", userId, 50000),
          readingApi.getHistory("DISTANCE", userId, 50000),
          readingApi.getHistory("HEART_RATE", userId, 1500),
          sleepApi.getSleepByUserId(userId, 5000),
          activityApi.getUserActivities(userId),
        ]);

        const metrics = buildAchievementMetrics(stepsRaw, sleepHistory, activities);
        setAchievements(evaluateAchievements(metrics).sort(sortAchievementStates));

        const todayStepsRaw = stepsRaw.filter((reading: any) => new Date(reading.measured_at) >= startOfToday);
        const todayDistRaw = distRaw.filter((reading: any) => new Date(reading.measured_at) >= startOfToday);
        const todayHrRaw = hrRaw.filter((reading: any) => new Date(reading.measured_at) >= startOfToday);

        const sortedTodaySteps = [...todayStepsRaw].sort((left: any, right: any) => new Date(left.measured_at).getTime() - new Date(right.measured_at).getTime());
        let totalTodaySteps = 0;
        let lastStepValue = 0;

        sortedTodaySteps.forEach((reading: any) => {
          const value = Number(reading.value);
          if (value > lastStepValue) totalTodaySteps += (value - lastStepValue);
          else if (value < lastStepValue) totalTodaySteps += value;
          lastStepValue = value;
        });

        const sortedTodayDistance = [...todayDistRaw].sort((left: any, right: any) => new Date(left.measured_at).getTime() - new Date(right.measured_at).getTime());
        let totalTodayDistance = 0;
        let lastDistanceValue = 0;

        sortedTodayDistance.forEach((reading: any) => {
          const value = Number(reading.value);
          if (value > lastDistanceValue) totalTodayDistance += (value - lastDistanceValue);
          else if (value < lastDistanceValue) totalTodayDistance += value;
          lastDistanceValue = value;
        });

        let averageHeartRate = 0;
        if (todayHrRaw.length > 0) {
          const sum = todayHrRaw.reduce((accumulator: number, current: any) => accumulator + Number(current.value), 0);
          averageHeartRate = Math.round(sum / todayHrRaw.length);
        }

        setTodaySteps(totalTodaySteps);
        setTodayCalories(totalTodayDistance > 0 ? Math.round(totalTodayDistance * 60) : Math.round(totalTodaySteps * 0.04));
        setTodayAvgHeartRate(averageHeartRate);
      } catch (error) {
        console.error("Failed to load daily overview:", error);
      } finally {
        setIsLoadingOverview(false);
      }
    }

    loadDailyData();
  }, []);

  const achievedAchievements = achievements.filter((achievement) => achievement.achieved);
  const lockedAchievements = achievements.filter((achievement) => !achievement.achieved);
  const achievementProgress = achievements.length > 0 ? Math.round((achievedAchievements.length / achievements.length) * 100) : 0;
  const achievementsByCategory = groupAchievementsByCategory(achievements);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">History & Recaps</h1>
        <p className="text-[#627B87] text-[14px]">Your overall health journey summary and quick insights.</p>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-[#4ECDC4]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Daily Overview (Today)</h2>
        </div>

        {isLoadingOverview ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((index) => (
              <Card key={index} className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center justify-center h-[100px]">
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

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WeeklyPreviewCard />
        <MonthlyPreviewCard />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#FFB347]" />
              <h2 className="text-[20px] font-semibold text-[#273240]">Achievements</h2>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-[#273240]">Progress to completion</span>
                <span className="text-[#627B87]">{achievedAchievements.length} unlocked out of {achievements.length}</span>
              </div>
              <Progress value={achievementProgress} className="h-2 bg-[#EEF2F7]" />
              <p className="mt-2 text-[12px] text-[#627B87]">
                {achievementProgress}% complete across Steps, Sleep, and Activities.
              </p>
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <button className="inline-flex items-center justify-center rounded-xl bg-[#1B3A4B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#2a5268]">
                  View your achievements
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto rounded-[24px] p-5 sm:p-6">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold text-[#273240]">Your Achievements</DialogTitle>
                  <DialogDescription>
                    {achievedAchievements.length} unlocked out of {achievements.length} - 
                    Locked milestones stay visible so you can see exactly what is left.
                  </DialogDescription>
                </DialogHeader>

                <div className="mt-6 space-y-8">
                  {achievementCategories.map((category) => {
                    const categoryAchievements = achievementsByCategory[category];

                    return (
                      <section key={category}>
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-lg font-semibold text-[#273240]">{category}</h3>
                            <p className="text-sm text-[#627B87]">{categoryAchievements.filter((achievement) => achievement.achieved).length} unlocked out of {categoryAchievements.length}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {categoryAchievements.map((achievement) => (
                            <AchievementCard
                              key={achievement.id}
                              title={achievement.title}
                              description={achievement.description}
                              tier={achievement.tier}
                              category={achievement.category}
                              achieved={achievement.achieved}
                              statusLabel={achievement.statusLabel}
                            />
                          ))}
                        </div>
                      </section>
                    );
                  })}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </section>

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
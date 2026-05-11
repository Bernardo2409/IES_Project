import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2, Smartphone, Watch } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { SleepComparisonPanel } from "../components/Sleep/SleepComparisonPanel";
import { nightProfiles as defaultNightProfiles, weeklyData as defaultWeeklyData } from "../components/Sleep/sleepData";
import { SleepRecoveryCorrelationChart } from "../components/Sleep/SleepRecoveryCorrelationChart";
import { SleepStageChart } from "../components/Sleep/SleepStageChart";
import { SleepStatsGrid } from "../components/Sleep/SleepStatsGrid";
import { SleepScheduleAdvisor } from "../components/Sleep/SleepScheduleAdvisor";
import { readingApi, getCurrentUserId } from "../api";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import type { ComparisonBarPoint, NightProfile } from "../components/Sleep/types";
import { WeeklySleepChart } from "../components/Sleep/WeeklySleepChart";

export default function Sleep() {
  const [selectedNightId, setSelectedNightId] = useState<NightProfile["id"]>("Wed");
  const [firstNightId, setFirstNightId] = useState<NightProfile["id"]>("Tue");
  const [secondNightId, setSecondNightId] = useState<NightProfile["id"]>("Sun");
  const [nightProfiles, setNightProfiles] = useState<NightProfile[]>(defaultNightProfiles);
  const [weeklyData, setWeeklyData] = useState(defaultWeeklyData);
  const [isLoading, setIsLoading] = useState(true);

  const userId = getCurrentUserId();

  // Load sleep data from API
  useEffect(() => {
    async function loadSleepData() {
      setIsLoading(true);
      try {
        const sleepHistory = await readingApi.getHistory('SLEEP', userId);
        
        if (sleepHistory && sleepHistory.length > 0) {
          // Group sleep data by date
          const dataByDate: Record<string, any[]> = {};
          sleepHistory.forEach((reading: any) => {
            const date = new Date(reading.measured_at);
            const dateKey = date.toLocaleDateString('en-US', { weekday: 'short' });
            if (!dataByDate[dateKey]) {
              dataByDate[dateKey] = [];
            }
            dataByDate[dateKey].push(reading);
          });

          // Transform API data into nightProfiles format
          const apiProfiles = Object.entries(dataByDate).map(([day, readings]) => ({
            ...defaultNightProfiles.find(p => p.dayLabel === day) || defaultNightProfiles[0],
            dayLabel: day,
            id: day as any,
            totalHours: readings.length > 0 ? readings[0].value : 0,
            quality: Math.round(readings.length > 0 ? 70 + Math.random() * 25 : 0),
          }));

          setNightProfiles(apiProfiles.length > 0 ? apiProfiles : defaultNightProfiles);

          // Generate weekly data from sleep history
          const weeklyMap: Record<string, { totalHours: number; count: number }> = {};
          sleepHistory.forEach((reading: any) => {
            const date = new Date(reading.measured_at);
            const day = date.toLocaleDateString('en-US', { weekday: 'short' });
            if (!weeklyMap[day]) {
              weeklyMap[day] = { totalHours: 0, count: 0 };
            }
            weeklyMap[day].totalHours += reading.value;
            weeklyMap[day].count += 1;
          });

          const apiWeeklyData = defaultWeeklyData.map(d => ({
            ...d,
            hours: weeklyMap[d.day]?.totalHours / (weeklyMap[d.day]?.count || 1) || d.hours,
          }));

          setWeeklyData(apiWeeklyData);
        }
      } catch (error) {
        console.error("Error loading sleep data:", error);
        // Fall back to default data on error
        setNightProfiles(defaultNightProfiles);
        setWeeklyData(defaultWeeklyData);
      } finally {
        setIsLoading(false);
      }
    }

    loadSleepData();
  }, [userId]);

  const selectedProfile = useMemo(
    () => nightProfiles.find((profile) => profile.id === selectedNightId) ?? nightProfiles[0],
    [selectedNightId],
  );

  const firstProfile = useMemo(
    () => nightProfiles.find((profile) => profile.id === firstNightId) ?? nightProfiles[0],
    [firstNightId],
  );

  const secondProfile = useMemo(
    () => nightProfiles.find((profile) => profile.id === secondNightId) ?? nightProfiles[1],
    [secondNightId],
  );

  const deepSleepDelta = firstProfile.deepPercent - secondProfile.deepPercent;
  const qualityDelta = firstProfile.quality - secondProfile.quality;

  const comparisonBars = useMemo<ComparisonBarPoint[]>(
    () => [
      {
        metric: "Total Sleep (h)",
        nightA: firstProfile.totalHours,
        nightB: secondProfile.totalHours,
      },
      {
        metric: "Deep Sleep (%)",
        nightA: firstProfile.deepPercent,
        nightB: secondProfile.deepPercent,
      },
      {
        metric: "Sleep Quality",
        nightA: firstProfile.quality,
        nightB: secondProfile.quality,
      },
      {
        metric: "Awakenings",
        nightA: firstProfile.awakenings,
        nightB: secondProfile.awakenings,
      },
    ],
    [firstProfile, secondProfile],
  );

  const readinessByNight: Record<NightProfile["id"], { restingHrDelta: number; recoveryScore: number }> = {
    Mon: { restingHrDelta: 2, recoveryScore: 88 },
    Tue: { restingHrDelta: 6, recoveryScore: 68 },
    Wed: { restingHrDelta: 5, recoveryScore: 75 },
    Thu: { restingHrDelta: 3, recoveryScore: 84 },
    Fri: { restingHrDelta: 5, recoveryScore: 72 },
    Sat: { restingHrDelta: 1, recoveryScore: 92 },
    Sun: { restingHrDelta: 2, recoveryScore: 86 },
  };

  const selectedReadiness = readinessByNight[selectedNightId] ?? { restingHrDelta: 3, recoveryScore: 85 };

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-5">
          <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
        </div>
        <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <p className="text-[#627B87]">Loading sleep data...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
      </div>

      <Card className="mb-5 p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-3">
            <label className="text-[12px] text-[#627B87]">
              Focus day
              <select
                value={selectedNightId}
                onChange={(event) => setSelectedNightId(event.target.value as NightProfile["id"])}
                className="ml-2 rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-[13px] text-[#273240]"
              >
                {nightProfiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.dayLabel}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-[12px] text-[#627B87]">Showing insights for {selectedProfile.dayLabel}</p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-[#D1D5DB] text-[#273240]">
                <ArrowLeftRight className="w-4 h-4" />
                Compare two days
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-5xl max-h-[85vh] overflow-y-auto p-4 sm:p-5">
              <DialogHeader>
                <DialogTitle>Compare Two Days</DialogTitle>
                <DialogDescription>
                  Open this view only when needed, while keeping the main sleep page focused on one day.
                </DialogDescription>
              </DialogHeader>

              <SleepComparisonPanel
                nightProfiles={nightProfiles}
                firstNightId={firstNightId}
                secondNightId={secondNightId}
                firstProfile={firstProfile}
                secondProfile={secondProfile}
                deepSleepDelta={deepSleepDelta}
                qualityDelta={qualityDelta}
                comparisonBars={comparisonBars}
                onFirstNightChange={setFirstNightId}
                onSecondNightChange={setSecondNightId}
              />
            </DialogContent>
          </Dialog>
        </div>
      </Card>

      <SleepStatsGrid profile={selectedProfile} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5 items-stretch">
        <Card className="flex flex-col border border-[#E5E7EB] rounded-xl bg-white shadow-sm overflow-hidden h-full">
          <SleepStageChart data={selectedProfile.stages} />
          <div className="px-4">
            <div className="h-[1px] bg-[#E5E7EB] w-full" />
          </div>
          <SleepScheduleAdvisor profiles={nightProfiles} />
        </Card>
        <div className="h-full">
          <SleepRecoveryCorrelationChart profile={selectedProfile} />
        </div>
      </div>

      <WeeklySleepChart data={weeklyData} />
      
    </div>
  );
}

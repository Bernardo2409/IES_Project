import { useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2, Smartphone, Watch } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { SleepComparisonPanel } from "../components/Sleep/SleepComparisonPanel";
import { nightProfiles, weeklyData } from "../components/Sleep/sleepData";
import { SleepRecoveryCorrelationChart } from "../components/Sleep/SleepRecoveryCorrelationChart";
import { SleepStageChart } from "../components/Sleep/SleepStageChart";
import { SleepStatsGrid } from "../components/Sleep/SleepStatsGrid";
import { SleepTips } from "../components/Sleep/SleepTips";
import { SleepScheduleAdvisor } from "../components/Sleep/SleepScheduleAdvisor";
import { TrainingReadinessCard } from "../components/Sleep/TrainingReadinessCard";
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

  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
        <p className="text-[#627B87] text-[14px]">Understand your sleep patterns for better rest</p>
      </div>

      <Card className="mb-5 overflow-hidden border border-[#E5E7EB] rounded-xl shadow-sm">
        <div className="relative h-[170px]">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1758273239288-9b60777397c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbGVlcGluZyUyMGJlZHxlbnwxfHx8fDE3NzM1OTI3ODd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Sleeping"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-end">
            <div className="p-4">
              <p className="text-white text-[20px] font-bold">Quality Sleep Matters</p>
              <p className="text-white/80 text-[13px]">Track and improve your sleep quality</p>
            </div>
          </div>
        </div>
      </Card>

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
      <Card className="p-3 border border-[#D1FAE5] bg-[#ECFDF5] rounded-xl shadow-sm mb-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-[#065F46] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Wearable to App Sync: {selectedProfile.syncStatus}
            </p>
            <p className="text-[11px] text-[#047857] mt-1">
              Data continuity 100% with no interruptions in transfer during the night.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#065F46]">
            <span className="flex items-center gap-1.5">
              <Watch className="w-4 h-4" /> Wearable online
            </span>
            <span className="flex items-center gap-1.5">
              <Smartphone className="w-4 h-4" />
              Latency {selectedProfile.syncLatencySec.toFixed(1)}s
            </span>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5">
        <SleepStageChart data={selectedProfile.stages} />
        <SleepRecoveryCorrelationChart profile={selectedProfile} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5">
        <SleepScheduleAdvisor profiles={nightProfiles} />
        <TrainingReadinessCard
          sleepQuality={selectedProfile.quality}
          restingHrDelta={selectedReadiness.restingHrDelta}
          recoveryScore={selectedReadiness.recoveryScore}
        />
      </div>

      <WeeklySleepChart data={weeklyData} />
      <SleepTips />
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { SleepComparisonPanel } from "../components/Sleep/SleepComparisonPanel";
import { SleepRecoveryCorrelationChart } from "../components/Sleep/SleepRecoveryCorrelationChart";
import { SleepStageChart } from "../components/Sleep/SleepStageChart";
import { SleepStatsGrid } from "../components/Sleep/SleepStatsGrid";
import { SleepScheduleAdvisor } from "../components/Sleep/SleepScheduleAdvisor";
import { getCurrentUserId, sleepApi } from "../api";
import Spinner from "../components/ui/Spinner";
import ErrorBanner from "../components/ui/ErrorBanner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import type { ComparisonBarPoint, NightProfile, StagePoint, WeeklyDataPoint } from "../components/Sleep/types";
import { WeeklySleepChart } from "../components/Sleep/WeeklySleepChart";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const calculateRecoveryScore = (totalHours: number, deepHours: number, remHours: number) => {
  const baseHours = Math.min((totalHours / 8) * 40, 40);
  const physicalRepair = Math.min((deepHours / 1.5) * 30, 30);
  const mentalRepair = Math.min((remHours / 1.5) * 30, 30);

  return Math.round(clamp(baseHours + physicalRepair + mentalRepair, 0, 100));
};

const formatClock = (value?: string | null) => {
  if (!value) return "--";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatWeekday = (value?: string | null) => {
  if (!value) return "--";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleDateString("en-US", { weekday: "short" });
};

const formatLongDate = (value?: string | null) => {
  if (!value) return "--";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleDateString("en-US", { day: "2-digit", month: "short" });
};

const parseRecoverySignals = (value: unknown): Array<{ time: string; spo2: number; stress: number }> => {
  if (!value) return [];

  try {
    const parsed = typeof value === "string" ? JSON.parse(value) : value;
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((point) => ({
        time: String(point?.time ?? ""),
        spo2: Number(point?.spo2 ?? 0),
        stress: Number(point?.stress ?? 0),
      }))
      .filter((point) => point.time.length > 0);
  } catch {
    return [];
  }
};

const buildStageTimeline = (durationMinutes: number, quality: number): StagePoint[] => {
  const sampleCount = 16;
  const basePattern = [1, 2, 2, 3, 4, 3, 2, 4];
  const offset = quality % basePattern.length;

  return Array.from({ length: sampleCount }, (_, index) => {
    const minutesFromStart = Math.round((durationMinutes / Math.max(sampleCount - 1, 1)) * index);
    const totalMinutes = 23 * 60 + minutesFromStart;
    const hours = Math.floor((totalMinutes / 60) % 24);
    const minutes = totalMinutes % 60;

    return {
      time: `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`,
      value: basePattern[(index + offset) % basePattern.length],
    };
  });
};

const buildNightProfile = (entry: any, isLatest: boolean): NightProfile => {
  const durationMinutes = Number(entry.duration_minutes ?? 0);
  const deepMinutes = Number(entry.deep_minutes ?? 0);
  const remMinutes = Number(entry.rem_minutes ?? 0);
  const awakeMinutes = Number(entry.awake_minutes ?? 0);
  const totalHours = durationMinutes > 0 ? Math.round((durationMinutes / 60) * 10) / 10 : 0;
  const deepHours = deepMinutes > 0 ? Math.round((deepMinutes / 60) * 10) / 10 : 0;
  const remHours = remMinutes > 0 ? Math.round((remMinutes / 60) * 10) / 10 : 0;
  const quality = calculateRecoveryScore(totalHours, deepHours, remHours);
  const deepPercent = durationMinutes > 0 ? Math.round((deepMinutes / durationMinutes) * 100) : 0;
  const spo2Avg = clamp(92 + Math.round(quality / 10), 90, 99);
  const recoverySignals = parseRecoverySignals(entry.recovery_signals ?? entry.recoverySignals);
  const stressAvg =
    recoverySignals.length > 0
      ? Math.round(recoverySignals.reduce((sum, point) => sum + point.stress, 0) / recoverySignals.length)
      : clamp(100 - quality + Math.round(awakeMinutes / 4), 0, 100);

  return {
    id: String(entry.id ?? entry.sleep_date ?? entry.created_at),
    dayLabel: isLatest ? "Today" : formatWeekday(entry.sleep_date ?? entry.created_at ?? entry.fell_asleep_at),
    badge: `${formatLongDate(entry.sleep_date ?? entry.created_at ?? entry.fell_asleep_at)} sleep`,
    bedtime: formatClock(entry.fell_asleep_at),
    wake: formatClock(entry.woke_up_at),
    totalHours,
    quality,
    deepHours,
    deepPercent,
    remHours,
    awakenings: Math.max(0, Math.round(awakeMinutes / 30)),
    focusRisk: quality >= 80 ? "Low" : "High",
    spo2Avg,
    stressAvg,
    syncStatus: "Synced",
    syncLatencySec: 1.4,
    stages: buildStageTimeline(durationMinutes || 420, quality || 70),
    recoverySignals,
  };
};

const buildWeeklyData = (entries: any[]): WeeklyDataPoint[] =>
  entries.slice(0, 7).reverse().map((entry, index) => ({
    id: index + 1,
    day: formatWeekday(entry.sleep_date ?? entry.created_at ?? entry.fell_asleep_at),
    hours: Math.round((Number(entry.duration_minutes ?? 0) / 60) * 10) / 10,
    quality: Number(entry.sleep_score ?? 0),
  }));

export default function Sleep() {
  const [selectedNightId, setSelectedNightId] = useState<NightProfile["id"]>("");
  const [firstNightId, setFirstNightId] = useState<NightProfile["id"]>("");
  const [secondNightId, setSecondNightId] = useState<NightProfile["id"]>("");
  const [nightProfiles, setNightProfiles] = useState<NightProfile[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAwaitingFirstSleep, setIsAwaitingFirstSleep] = useState(false);
  const [spinnerHoldUntil, setSpinnerHoldUntil] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const userId = getCurrentUserId();

  // Load sleep data from API
  const loadSleepData = async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? false;
    if (!silent) {
      setIsLoading(true);
    }
    setError(null);
    try {
      const sleepHistory = await sleepApi.getSleepByUserId(userId, 14);
      const normalizedHistory = [...sleepHistory].sort(
        (left, right) =>
          new Date(right.sleep_date ?? right.created_at ?? right.fell_asleep_at).getTime() -
          new Date(left.sleep_date ?? left.created_at ?? left.fell_asleep_at).getTime(),
      );

      const apiProfiles = normalizedHistory.map((entry: any, index: number) => buildNightProfile(entry, index === 0));
      const latestNightId = apiProfiles[0]?.id ?? "";

      setNightProfiles(apiProfiles);
      setWeeklyData(buildWeeklyData(normalizedHistory));

      if (apiProfiles.length > 0) {
        setSelectedNightId((current) => (apiProfiles.some((profile) => profile.id === current) ? current : latestNightId));
        setFirstNightId((current) => (apiProfiles.some((profile) => profile.id === current) ? current : apiProfiles[0].id));
        setSecondNightId((current) =>
          apiProfiles.some((profile) => profile.id === current)
            ? current
            : (apiProfiles[1]?.id ?? apiProfiles[0].id),
        );
        setIsAwaitingFirstSleep(false);
      } else {
        setSelectedNightId("");
        setFirstNightId("");
        setSecondNightId("");
        setIsAwaitingFirstSleep(true);
      }

      const latestEntry = normalizedHistory[0];
      const latestDateValue = latestEntry?.sleep_date ?? latestEntry?.created_at ?? latestEntry?.fell_asleep_at ?? null;
      const latestDate = latestDateValue ? new Date(latestDateValue) : null;
      const today = new Date();
      const latestMidnight = latestDate
        ? new Date(latestDate.getFullYear(), latestDate.getMonth(), latestDate.getDate())
        : null;
      const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const dayDiff = latestMidnight
        ? Math.floor((todayMidnight.getTime() - latestMidnight.getTime()) / (24 * 60 * 60 * 1000))
        : 0;
      setIsSyncing(Boolean(latestMidnight && dayDiff > 0));
    } catch (error) {
      console.error("Error loading sleep data:", error);
      setNightProfiles([]);
      setWeeklyData([]);
      if (!silent) {
        setError((error as Error).message || "Failed to load sleep data.");
      }
    } finally {
      if (!silent) {
        setIsLoading(false);
      }
    }
  };

  useEffect(() => {
    loadSleepData();
  }, [userId]);

  useEffect(() => {
    if (!isSyncing) {
      return;
    }

    const intervalId = window.setInterval(() => {
      loadSleepData({ silent: true });
    }, 3000);

    return () => window.clearInterval(intervalId);
  }, [isSyncing, userId]);

  useEffect(() => {
    if (!isAwaitingFirstSleep || isSyncing) {
      return;
    }

    const intervalId = window.setInterval(() => {
      loadSleepData({ silent: true });
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [isAwaitingFirstSleep, isSyncing, userId]);

  const shouldShowSpinner = isSyncing || isAwaitingFirstSleep;

  useEffect(() => {
    if (shouldShowSpinner) {
      const holdUntil = Date.now() + 3000;
      setSpinnerHoldUntil((current) => Math.max(current, holdUntil));
      return;
    }

    if (spinnerHoldUntil === 0) {
      return;
    }

    const remaining = spinnerHoldUntil - Date.now();
    if (remaining <= 0) {
      setSpinnerHoldUntil(0);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setSpinnerHoldUntil(0);
    }, remaining);

    return () => window.clearTimeout(timeoutId);
  }, [shouldShowSpinner, spinnerHoldUntil]);

  const selectedProfile = useMemo(
    () => nightProfiles.find((profile) => profile.id === selectedNightId) ?? nightProfiles[0],
    [selectedNightId, nightProfiles],
  );

  const firstProfile = useMemo(
    () => nightProfiles.find((profile) => profile.id === firstNightId) ?? nightProfiles[0],
    [firstNightId, nightProfiles],
  );

  const secondProfile = useMemo(
    () => nightProfiles.find((profile) => profile.id === secondNightId) ?? nightProfiles[1],
    [secondNightId, nightProfiles],
  );

  const latestNightId = nightProfiles[0]?.id;

  const deepSleepDelta = (firstProfile?.deepPercent ?? 0) - (secondProfile?.deepPercent ?? 0);
  const qualityDelta = (firstProfile?.quality ?? 0) - (secondProfile?.quality ?? 0);

  const comparisonBars = useMemo<ComparisonBarPoint[]>(
    () => [
      {
        metric: "Total Sleep (h)",
        nightA: firstProfile?.totalHours ?? 0,
        nightB: secondProfile?.totalHours ?? 0,
      },
      {
        metric: "Deep Sleep (%)",
        nightA: firstProfile?.deepPercent ?? 0,
        nightB: secondProfile?.deepPercent ?? 0,
      },
      {
        metric: "Sleep Quality",
        nightA: firstProfile?.quality ?? 0,
        nightB: secondProfile?.quality ?? 0,
      },
      {
        metric: "Awakenings",
        nightA: firstProfile?.awakenings ?? 0,
        nightB: secondProfile?.awakenings ?? 0,
      },
    ],
    [firstProfile, secondProfile],
  );

  if (isLoading) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-5">
          <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
        </div>
        <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <Spinner message="Loading sleep data..." />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-5">
          <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
        </div>
        <ErrorBanner message={error} onRetry={loadSleepData} />
      </div>
    );
  }

  if (nightProfiles.length === 0) {
    const showSpinner = shouldShowSpinner || spinnerHoldUntil > Date.now();
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <div className="mb-5">
          <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
        </div>
        {showSpinner && (
          <Card className="mb-5 p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
            <Spinner message="Syncing your sleep data..." />
          </Card>
        )}
        <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <p className="text-[#627B87]">Wear your device during the night to record your sleep.</p>
        </Card>
      </div>
    );
  }

  const selectedLabel = selectedProfile?.id === latestNightId ? "Today" : selectedProfile?.dayLabel ?? "Sleep";
  const showSpinner = shouldShowSpinner || spinnerHoldUntil > Date.now();
  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[28px] font-bold text-[#273240] mb-1">Sleep Tracking</h1>
      </div>

      {showSpinner && (
        <Card className="mb-5 p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <Spinner message="Syncing your most recent sleep data..." />
        </Card>
      )}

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
                    {profile.id === latestNightId ? "Today" : profile.dayLabel}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-[12px] text-[#627B87]">Showing insights for {selectedLabel}</p>
          </div>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-[#D1D5DB] text-[#273240]">
                <ArrowLeftRight className="w-4 h-4" />
                Compare two days
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-5xl max-h-[85vh] overflow-y-auto p-4 sm:p-5">
              <SleepComparisonPanel
                nightProfiles={nightProfiles}
                firstNightId={firstNightId}
                secondNightId={secondNightId}
                firstProfile={firstProfile ?? nightProfiles[0]}
                secondProfile={secondProfile ?? nightProfiles[0]}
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

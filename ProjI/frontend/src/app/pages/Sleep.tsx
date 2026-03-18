import { useMemo, useState } from "react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Card } from "../components/ui/card";
import { SleepComparisonPanel } from "../components/Sleep/SleepComparisonPanel";
import { nightProfiles, weeklyData } from "../components/Sleep/sleepData";
import { SleepStageChart } from "../components/Sleep/SleepStageChart";
import { SleepStatsGrid } from "../components/Sleep/SleepStatsGrid";
import { SleepTips } from "../components/Sleep/SleepTips";
import type { ComparisonBarPoint, NightProfile } from "../components/Sleep/types";
import { WeeklySleepChart } from "../components/Sleep/WeeklySleepChart";

export default function Sleep() {
  const [firstNightId, setFirstNightId] = useState<NightProfile["id"]>("Tue");
  const [secondNightId, setSecondNightId] = useState<NightProfile["id"]>("Sun");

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

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">Sleep Tracking</h1>
        <p className="text-[#627B87] text-[14px]">Understand your sleep patterns for better rest</p>
      </div>

      <Card className="mb-8 overflow-hidden border border-[#E5E7EB] rounded-xl shadow-sm">
        <div className="relative h-[240px]">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1758273239288-9b60777397c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbGVlcGluZyUyMGJlZHxlbnwxfHx8fDE3NzM1OTI3ODd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Sleeping"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-end">
            <div className="p-6">
              <p className="text-white text-[24px] font-bold">Quality Sleep Matters</p>
              <p className="text-white/80 text-[14px]">Track and improve your sleep quality</p>
            </div>
          </div>
        </div>
      </Card>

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

      <SleepStatsGrid profile={firstProfile} />
      <SleepStageChart data={firstProfile.stages} />
      <WeeklySleepChart data={weeklyData} />
      <SleepTips />
    </div>
  );
}

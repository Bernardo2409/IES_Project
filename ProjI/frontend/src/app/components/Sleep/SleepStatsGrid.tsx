
import { Card } from "../ui/card";
import type { NightProfile } from "./types";

type SleepStatsGridProps = {
  profile: NightProfile;
};

export function SleepStatsGrid({ profile }: SleepStatsGridProps) {
  const sleepQualityLabel =
    profile.quality >= 90 ? "Excellent recovery" :
    profile.quality >= 75 ? "Good recovery" :
    profile.quality >= 60 ? "Fair recovery" :
    profile.quality > 0 ? "Poor recovery" :
    "N/A";

  const sleepQualityLabelColor =
    profile.quality >= 90 ? "text-emerald-600" :
    profile.quality >= 75 ? "text-sky-600" :
    profile.quality >= 60 ? "text-amber-600" :
    profile.quality > 0 ? "text-rose-600" :
    "text-[#627B87]";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col items-center text-center">

        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Total Sleep Duration</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.totalHours}h</p>
        <p className="text-[11px] text-[#627B87] mt-1">
          Bed {profile.bedtime} · Wake {profile.wake}
        </p>
      </Card>

      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col items-center text-center">

        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Overall Sleep Quality</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.quality}%</p>
        <p className={`text-[11px] mt-1 ${sleepQualityLabelColor}`}>{sleepQualityLabel}</p>
      </Card>

      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col items-center text-center">

        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Deep Sleep Duration</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.deepHours}h</p>
        <p className="text-[11px] text-[#627B87] mt-1">{profile.deepPercent}% of total</p>
      </Card>

      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col items-center text-center">

        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Average Stress Index</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.stressAvg}</p>
        <p className="text-[11px] text-[#627B87] mt-1">Average overnight stress index</p>
      </Card>
    </div>
  );
}

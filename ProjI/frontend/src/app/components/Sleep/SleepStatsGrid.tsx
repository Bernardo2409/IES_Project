import { Activity, Clock, Moon, TrendingUp } from "lucide-react";
import { Card } from "../ui/card";
import type { NightProfile } from "./types";

type SleepStatsGridProps = {
  profile: NightProfile;
};

export function SleepStatsGrid({ profile }: SleepStatsGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="p-2 bg-[#FFB347]/10 rounded-lg">
            <Moon className="w-5 h-5 text-[#FFB347]" />
          </div>
        </div>
        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Last Night</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.totalHours}h</p>
        <p className="text-[11px] text-green-500 mt-1">
          Bed {profile.bedtime} · Wake {profile.wake}
        </p>
      </Card>

      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="p-2 bg-[#707FDD]/10 rounded-lg">
            <TrendingUp className="w-5 h-5 text-[#707FDD]" />
          </div>
        </div>
        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Sleep Quality</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.quality}%</p>
        <p className="text-[11px] text-green-500 mt-1">{profile.dayLabel}</p>
      </Card>

      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="p-2 bg-[#4ECDC4]/10 rounded-lg">
            <Clock className="w-5 h-5 text-[#4ECDC4]" />
          </div>
        </div>
        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Deep Sleep</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.deepHours}h</p>
        <p className="text-[11px] text-[#627B87] mt-1">{profile.deepPercent}% of total</p>
      </Card>

      <Card className="p-3 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="p-2 bg-[#EF4444]/10 rounded-lg">
            <Activity className="w-5 h-5 text-[#EF4444]" />
          </div>
        </div>
        <p className="text-[#627B87] text-[11px] uppercase tracking-wider mb-1">Stress / Anxiety</p>
        <p className="text-[24px] font-bold text-[#273240] leading-none">{profile.stressAvg}</p>
        <p className="text-[11px] text-[#627B87] mt-1">Average overnight stress index</p>
      </Card>
    </div>
  );
}

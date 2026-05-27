import { useMemo, useState } from "react";
import { AlarmClock, MoonStar, Sunrise } from "lucide-react";
import { Card } from "../ui/card";
import type { NightProfile } from "./types";

type SleepScheduleAdvisorProps = {
  profiles: NightProfile[];
};


function parseTimeToMinutes(time: string) {
  const [clock, meridiem] = time.split(" ");
  const [rawHours, rawMinutes] = clock.split(":").map(Number);

  let hours = rawHours % 12;
  if (meridiem === "PM") {
    hours += 12;
  }

  return hours * 60 + rawMinutes;
}

function formatMinutesToClock(totalMinutes: number) {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const suffix = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")} ${suffix}`;
}

function averageMinutes(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  const sum = values.reduce((acc, value) => acc + value, 0);
  return Math.round(sum / values.length);
}

function calculateBedtime(wakeMinutes: number, cycles: number, sleepLatencyMinutes = 15) {
  return wakeMinutes - cycles * 90 - sleepLatencyMinutes;
}

export function SleepScheduleAdvisor({ profiles }: SleepScheduleAdvisorProps) {
  const historicalWake = useMemo(
    () => averageMinutes(profiles.map((profile) => parseTimeToMinutes(profile.wake))),
    [profiles],
  );

  const historicalBed = useMemo(
    () => averageMinutes(profiles.map((profile) => parseTimeToMinutes(profile.bedtime))),
    [profiles],
  );

  const recommendedWake = historicalWake;
  const idealBedForSixCycles = calculateBedtime(recommendedWake, 6);
  const sweetSpotBedForFiveCycles = calculateBedtime(recommendedWake, 5);
  const emergencyBedForFourCycles = calculateBedtime(recommendedWake, 4);

  return (
    <div className="p-5 flex flex-col flex-1 justify-center bg-gradient-to-b from-white to-[#F8FAFC]">
      <div className="mb-5">
        <h3 className="text-[18px] font-bold text-[#273240] flex items-center gap-2">
          <MoonStar className="w-5 h-5 text-[#707FDD]" />
          Sleep Time Recommendation
        </h3>
        <p className="text-[13px] text-[#627B87] mt-1.5 leading-relaxed">
          Based on 90-minute sleep cycles plus a 15-minute window to fall asleep.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow group">
          <div className="p-3 bg-[#EEF2FF] rounded-xl group-hover:bg-[#707FDD]/10 transition-colors">
             <MoonStar className="w-6 h-6 text-[#3730A3]" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B21B6]">Best bedtime</p>
            <p className="text-[22px] font-black text-[#3730A3]">{formatMinutesToClock(idealBedForSixCycles)}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 bg-white border border-[#E5E7EB] rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow group">
          <div className="p-3 bg-[#EFF6FF] rounded-xl group-hover:bg-[#3B82F6]/10 transition-colors">
             <Sunrise className="w-6 h-6 text-[#1E3A8A]" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">Usual Wake-up</p>
            <p className="text-[22px] font-black text-[#1E3A8A]">{formatMinutesToClock(recommendedWake)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-3 hover:border-[#707FDD] transition-colors">
          <p className="text-[#627B87] text-[10px] font-bold uppercase tracking-widest">6 cycles</p>
          <p className="font-bold text-[15px] text-[#273240] mt-1">{formatMinutesToClock(idealBedForSixCycles)}</p>
          <p className="text-[#627B87] text-[11px] mt-1">9h total · Optimal</p>
        </div>
        <div className="rounded-xl border border-[#E5E7EB] bg-white p-3 hover:border-[#707FDD] transition-colors">
          <p className="text-[#627B87] text-[10px] font-bold uppercase tracking-widest">5 cycles</p>
          <p className="font-bold text-[15px] text-[#273240] mt-1">{formatMinutesToClock(sweetSpotBedForFiveCycles)}</p>
          <p className="text-[#627B87] text-[11px] mt-1">7.5h total · Healthy</p>
        </div>
        <div className="rounded-xl border border-[#FEF3C7] bg-[#FFFBEB] p-3 border-dashed">
          <p className="text-[#B45309] text-[10px] font-bold uppercase tracking-widest">4 cycles</p>
          <p className="font-bold text-[15px] text-[#B45309] mt-1">{formatMinutesToClock(emergencyBedForFourCycles)}</p>
          <p className="text-[#B45309] text-[11px] mt-1 opacity-80">6h · Minimal</p>
        </div>
      </div>
    </div>
  );
}

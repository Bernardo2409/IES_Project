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
  const recommendedBed = recommendedWake - Math.round(8 * 60);

  return (
    <div className="p-3 flex flex-col flex-1 justify-center">
      <div className="mb-3">
        <h3 className="text-[16px] font-semibold text-[#273240]">Sleep Time Recommendation</h3>
      </div>

      <div className="flex items-center gap-4 border border-[#E5E7EB] bg-[#F8FAFC] rounded-lg p-3">
        <div className="flex-1 flex items-center gap-3">
          <div className="p-2 bg-[#EEF2FF] rounded-lg">
             <MoonStar className="w-5 h-5 text-[#3730A3]" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-[#5B21B6]">Bedtime</p>
            <p className="text-[18px] font-bold text-[#3730A3]">{formatMinutesToClock(recommendedBed)}</p>
          </div>
        </div>
        
        <div className="w-[1px] h-10 bg-[#E5E7EB]"></div>
        
        <div className="flex-1 flex items-center gap-3">
          <div className="p-2 bg-[#EFF6FF] rounded-lg">
             <Sunrise className="w-5 h-5 text-[#1E3A8A]" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wide text-[#1D4ED8]">Wake-up</p>
            <p className="text-[18px] font-bold text-[#1E3A8A]">{formatMinutesToClock(recommendedWake)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

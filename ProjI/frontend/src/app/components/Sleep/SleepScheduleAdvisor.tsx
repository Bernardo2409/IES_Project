import { useMemo, useState } from "react";
import { AlarmClock, MoonStar, Sunrise } from "lucide-react";
import { Card } from "../ui/card";
import type { NightProfile } from "./types";

type SleepScheduleAdvisorProps = {
  profiles: NightProfile[];
};

const sleepTargets = [7.5, 8, 8.5];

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
  const [targetHours, setTargetHours] = useState(8);

  const historicalWake = useMemo(
    () => averageMinutes(profiles.map((profile) => parseTimeToMinutes(profile.wake))),
    [profiles],
  );

  const historicalBed = useMemo(
    () => averageMinutes(profiles.map((profile) => parseTimeToMinutes(profile.bedtime))),
    [profiles],
  );

  const recommendedWake = historicalWake;
  const recommendedBed = recommendedWake - Math.round(targetHours * 60);

  const consistencyDelta = Math.abs(recommendedBed - historicalBed);

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[16px] font-semibold text-[#273240]">Sleep Time Recommendation</h3>
          <p className="text-[12px] text-[#627B87] mt-1">
            Based on your previous nights, this assistant suggests an ideal bedtime and wake-up time.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {sleepTargets.map((hours) => (
            <button
              key={hours}
              type="button"
              onClick={() => setTargetHours(hours)}
              className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                targetHours === hours
                  ? "border-[#707FDD] bg-[#707FDD]/10 text-[#5a6acf]"
                  : "border-[#E5E7EB] text-[#627B87] hover:bg-[#F8FAFC]"
              }`}
            >
              {hours}h target
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <Card className="p-3 border border-[#C7D2FE] bg-[#EEF2FF] rounded-xl">
          <p className="text-[11px] uppercase tracking-wide text-[#5B21B6] mb-1.5">Tonight bedtime</p>
          <p className="text-[24px] font-bold text-[#3730A3] flex items-center gap-2">
            <MoonStar className="w-5 h-5" /> {formatMinutesToClock(recommendedBed)}
          </p>
          <p className="text-[12px] text-[#4C1D95] mt-1">Recommended to hit your {targetHours}h sleep target.</p>
        </Card>

        <Card className="p-3 border border-[#BFDBFE] bg-[#EFF6FF] rounded-xl">
          <p className="text-[11px] uppercase tracking-wide text-[#1D4ED8] mb-1.5">Suggested wake-up</p>
          <p className="text-[24px] font-bold text-[#1E3A8A] flex items-center gap-2">
            <Sunrise className="w-5 h-5" /> {formatMinutesToClock(recommendedWake)}
          </p>
          <p className="text-[12px] text-[#1E40AF] mt-1">Aligned with your recent average wake pattern.</p>
        </Card>
      </div>

      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3">
        <p className="text-[12px] text-[#273240] font-medium flex items-center gap-1.5">
          <AlarmClock className="w-4 h-4 text-[#707FDD]" />
          Schedule consistency insight
        </p>
        <p className="text-[11px] text-[#627B87] mt-1 leading-5">
          Your recommended bedtime is {Math.round(consistencyDelta / 60)}h away from your historical bedtime average.
          Keeping this window stable improves sleep quality and recovery consistency.
        </p>
      </div>
    </Card>
  );
}

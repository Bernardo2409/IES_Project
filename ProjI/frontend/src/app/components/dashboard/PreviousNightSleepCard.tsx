import { ChevronRight, Moon } from "lucide-react";
import { useMemo } from "react";
import { useNavigate } from "react-router";
import { nightProfiles } from "../Sleep/sleepData";
import { Card } from "../ui/card";

const fallbackSleep = {
  totalHours: 8,
  quality: 72,
  deepPercent: 21,
  spo2Avg: 95,
};

export function PreviousNightSleepCard() {
  const navigate = useNavigate();

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yesterdayDay = yesterday.toLocaleDateString("en-US", { weekday: "short" });
  const yesterdayLabel = yesterday.toLocaleDateString("en-US", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

  const previousNight = useMemo(
    () => nightProfiles.find((profile) => profile.dayLabel === yesterdayDay),
    [yesterdayDay],
  );

  const sleep = previousNight ?? fallbackSleep;
  const sleepQualityLabel =
    sleep.quality >= 80 ? "Great" : sleep.quality >= 65 ? "Fair" : "Poor";

  return (
    <Card
      className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[240px] flex flex-col cursor-pointer hover:border-[#C7D2FE] hover:shadow-md transition-all"
      onClick={() => navigate("/sleep")}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigate("/sleep");
        }
      }}
      aria-label="Open sleep details"
    >
      <div className="flex items-start justify-between mb-1.5">
        <div>
          <p className="text-[14px] font-medium text-[#273240]">Sleep</p>
          <p className="text-[11px] text-[#627B87] leading-tight">Previous night • {yesterdayLabel}</p>
        </div>
        <Moon className="w-4 h-4 text-[#707FDD]" />
      </div>

      <div className="grid grid-cols-2 gap-y-2 text-[12px]">
        <p className="text-[#627B87]">Duration</p>
        <p className="text-right text-[#273240] font-medium">{sleep.totalHours}h</p>

        <p className="text-[#627B87]">Quality</p>
        <p className="text-right text-[#273240] font-medium">{sleep.quality}% ({sleepQualityLabel})</p>

        <p className="text-[#627B87]">Deep Sleep</p>
        <p className="text-right text-[#273240] font-medium">{sleep.deepPercent}%</p>

        <p className="text-[#627B87]">Avg SpO2</p>
        <p className="text-right text-[#273240] font-medium">{sleep.spo2Avg}%</p>
      </div>

      <div className="mt-auto pt-2 border-t border-[#F1F2F7] flex items-center justify-between text-[11px] text-[#5a6acf] font-medium">
        <span>Open Sleep tab</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </div>
    </Card>
  );
}

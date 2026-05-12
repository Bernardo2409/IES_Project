import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Card } from "../ui/card";

const fallbackSleep = {
  totalHours: 0,
  quality: 0,
  deepPercent: 0,
  spo2Avg: 0,
};

type PreviousNightSleepCardProps = {
  sleepData?: any;
};

export function PreviousNightSleepCard({ sleepData }: PreviousNightSleepCardProps) {
  const navigate = useNavigate();

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yesterdayLabel = yesterday.toLocaleDateString("en-US", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

  const sleep = sleepData ?? fallbackSleep;
  const sleepQualityLabel =
    sleep.quality >= 80 ? "Great" : sleep.quality >= 65 ? "Fair" : sleep.quality > 0 ? "Poor" : "N/A";

  return (
    <Card
      className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[240px] flex flex-col cursor-pointer hover:border-[#C7D2FE] hover:shadow-md transition-all"
      onClick={() => navigate("/dashboard/sleep")}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          navigate("/dashboard/sleep");
        }
      }}
      aria-label="Open sleep details"
    >
      <div className="mb-4">
        <p className="text-[18px] font-bold text-[#273240]">Sleep</p>
        <p className="text-[12px] text-[#627B87] font-medium mt-1">Last Recorded • {yesterdayLabel}</p>
      </div>

      <div className="grid grid-cols-2 gap-y-3 text-[14px] mb-4">
        <p className="text-[#627B87] font-medium">Duration</p>
        <p className="text-right text-[#273240] font-bold">{sleep.totalHours}h</p>

        <p className="text-[#627B87] font-medium">Quality</p>
        <p className="text-right text-[#273240] font-bold">{sleep.quality}% ({sleepQualityLabel})</p>

        <p className="text-[#627B87] font-medium">Deep Sleep</p>
        <p className="text-right text-[#273240] font-bold">{sleep.deepPercent}%</p>
      </div>

      <div className="pt-3 border-t border-[#F1F2F7] flex items-center justify-between text-[12px] text-[#5a6acf] font-bold mt-2 mb-10">
        <span>Detailed Analysis</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </Card>
  );
}
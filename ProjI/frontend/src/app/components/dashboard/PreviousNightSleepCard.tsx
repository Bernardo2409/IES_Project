import { ChevronRight, Moon } from "lucide-react";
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
      className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm h-[280px] flex flex-col justify-between group transition-all hover:shadow-md cursor-pointer"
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
      <div className="flex justify-between items-center">
        <p className="text-[14px] font-semibold text-[#273240]">Sleep</p>
        <div className="p-3 bg-[#707FDD]/10 rounded-lg text-[#707FDD] group-hover:scale-110 transition-transform">
          <Moon className="w-6 h-6" />
        </div>
      </div>

      <div className="space-y-3 mt-4">
        <div className="flex justify-between items-baseline">
          <p className="text-[14px] font-semibold text-[#627B87]">Duration</p>
          <p className="text-[24px] font-bold text-[#1B3A4B]">{sleep.totalHours}h</p>
        </div>
        <div className="flex justify-between items-baseline">
          <p className="text-[14px] font-semibold text-[#627B87]">Quality</p>
          <p className="text-[16px] font-bold text-[#1B3A4B]">
            {sleep.quality}% ({sleepQualityLabel})
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between text-[12px] font-bold text-[#627B87] uppercase tracking-widest group-hover:translate-x-1 transition-transform">
        <span>Detailed Analysis</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </Card>
  );
}
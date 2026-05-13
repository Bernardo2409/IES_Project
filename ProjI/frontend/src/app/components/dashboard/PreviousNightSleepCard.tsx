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
      className="p-6 rounded-[32px] bg-white/80 backdrop-blur-md border border-[#E0E9ED] shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-[280px] flex flex-col justify-between group transition-all hover:shadow-lg cursor-pointer"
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
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-[#627B87] uppercase tracking-wider mb-1">Sleep</p>
          <div className="h-1 w-12 bg-[#707FDD] rounded-full" />
        </div>
        <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-[#707FDD] group-hover:scale-110 transition-transform">
          <Moon className="w-6 h-6" />
        </div>
      </div>

      <div className="space-y-3 mt-4">
        <div className="flex justify-between items-baseline">
          <p className="text-sm font-bold text-[#627B87]">Duration</p>
          <p className="text-2xl font-black text-[#1B3A4B]">{sleep.totalHours}h</p>
        </div>
        <div className="flex justify-between items-baseline">
          <p className="text-sm font-bold text-[#627B87]">Quality</p>
          <p className="text-sm font-black text-[#1B3A4B]">
            {sleep.quality}% ({sleepQualityLabel})
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-[#E0E9ED] flex items-center justify-between text-[11px] font-black  text-[#627B87 uppercase tracking-widest group-hover:translate-x-1 transition-transform">
        <span>Detailed Analysis</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </Card>
  );
}
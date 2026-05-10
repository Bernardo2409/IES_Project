import { Square, Timer, Route, Flame } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface ActiveWorkoutProps {
  seconds: number;
  formatTime: (s: number) => string;
  onStop: () => void;
  type: 'WALKING' | 'RUNNING';
}

export function ActiveWorkout({ seconds, formatTime, onStop, type }: ActiveWorkoutProps) {
  const isRunning = type === 'RUNNING';
  const pace = isRunning ? "5:20" : "12:30";
  const distance = (seconds * (isRunning ? 0.003 : 0.0015)).toFixed(2);
  const calories = Math.floor(seconds * (isRunning ? 0.2 : 0.08));

  return (
    <div className="flex flex-col items-center mt-4 animate-in zoom-in-95 duration-300">
      <Card className="w-full max-w-2xl p-10 border-4 border-[#4ECDC4]/30 rounded-3xl bg-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-[#4ECDC4] animate-pulse"></div>
        <div className="text-center mb-10">
          <Badge className="bg-red-100 text-red-600 hover:bg-red-100 border-none mb-4 animate-pulse uppercase tracking-widest px-4 py-1">
            • Live Tracking
          </Badge>
          <h2 className="text-[#627B87] font-semibold text-[18px] uppercase tracking-widest mb-2">
            {isRunning ? "Running" : "Walking"}
          </h2>
          <div className="text-[80px] md:text-[120px] font-black text-[#273240] leading-none tracking-tighter tabular-nums">
            {formatTime(seconds)}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-10 divide-x divide-slate-100 border-y border-slate-100 py-6">
          <div className="text-center">
            <p className="text-[#627B87] text-[12px] uppercase mb-1 flex items-center justify-center gap-1"><Timer className="w-3 h-3" /> Pace</p>
            <p className="text-[24px] font-bold text-[#273240]">{pace}</p>
          </div>
          <div className="text-center">
            <p className="text-[#627B87] text-[12px] uppercase mb-1 flex items-center justify-center gap-1"><Route className="w-3 h-3" /> Distance</p>
            <p className="text-[24px] font-bold text-[#273240]">{distance} <span className="text-[14px]">km</span></p>
          </div>
          <div className="text-center">
            <p className="text-[#627B87] text-[12px] uppercase mb-1 flex items-center justify-center gap-1"><Flame className="w-3 h-3 text-orange-400" /> Kcal</p>
            <p className="text-[24px] font-bold text-[#273240]">{calories}</p>
          </div>
        </div>
        <div className="flex justify-center">
          <button onClick={onStop} className="bg-[#FF6B6B] hover:bg-[#ff5252] text-white px-10 py-5 rounded-full shadow-[0_4px_20px_0_rgba(255,107,107,0.4)] transition-all hover:scale-105 flex items-center gap-2 font-bold text-[18px]">
            <Square className="w-6 h-6 fill-current" /> FINISH WORKOUT
          </button>
        </div>
      </Card>
    </div>
  );
}
import { Play, Pause, Activity as ActivityIcon } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";

interface StartWalkBannerProps {
  mode: 'idle' | 'walking' | 'running';
  onToggleWalk: () => void;
  onToggleRun: () => void;
}

export function StartWalkBanner({ mode, onToggleWalk, onToggleRun }: StartWalkBannerProps) {
  return (
    <Card className="mb-8 p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-r from-[#4ECDC4]/10 to-transparent shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-[#4ECDC4]/20 rounded-full">
          <ActivityIcon className="w-6 h-6 text-[#4ECDC4]" />
        </div>
        <div>
          <h3 className="text-[20px] font-bold text-[#273240]">Ready for an activity?</h3>
          <p className="text-[#627B87] text-[14px]">
            {mode === 'walking'
              ? "Walking mode is active: monitoring your heart rate in real time."
              : mode === 'running'
              ? "Running mode is active: monitoring your heart rate in real time."
              : "Start walking or running mode to track heart rate live in this page."}
          </p>
        </div>
      </div>
      <div className="flex w-full md:w-auto gap-4">
        <Button
          onClick={onToggleWalk}
          variant={mode === 'walking' ? "destructive" : "default"}
          className={`w-full md:w-auto font-bold text-[14px] px-8 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${mode === 'walking' ? 'bg-[#FF6B6B] hover:bg-[#e56060]' : 'bg-[#4ECDC4] hover:bg-[#3ab5ac] text-white'}`}
        >
          {mode === 'walking' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          {mode === 'walking' ? "PAUSE WALKING" : "START WALK"}
        </Button>
        <Button
          onClick={onToggleRun}
          variant={mode === 'running' ? "destructive" : "default"}
          className={`w-full md:w-auto font-bold text-[14px] px-8 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 ${mode === 'running' ? 'bg-[#FF6B6B] hover:bg-[#e56060]' : 'bg-[#707FDD] hover:bg-[#5b68c0] text-white'}`}
        >
          {mode === 'running' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          {mode === 'running' ? "PAUSE RUNNING" : "START RUN"}
        </Button>
      </div>
    </Card>
  );
}
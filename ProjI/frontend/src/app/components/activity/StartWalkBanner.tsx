import { Play, Activity as ActivityIcon } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";

interface StartWalkBannerProps {
  isWalking: boolean;
  onStartWalk: () => void;
}

export function StartWalkBanner({ isWalking, onStartWalk }: StartWalkBannerProps) {
  return (
    <Card className="mb-8 p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-r from-[#4ECDC4]/10 to-transparent shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-md transition-all">
      <div className="flex items-center gap-4">
        <div className="p-4 bg-[#4ECDC4]/20 rounded-full">
          <ActivityIcon className="w-6 h-6 text-[#4ECDC4]" />
        </div>
        <div>
          <h3 className="text-[20px] font-bold text-[#273240]">Ready for a walk?</h3>
          <p className="text-[#627B87] text-[14px]">
            {isWalking
              ? "Walking mode is active: monitoring your heart rate in real time."
              : "Start walking mode to track heart rate live in this page."}
          </p>
        </div>
      </div>
      <Button
        onClick={onStartWalk}
        className="w-full md:w-auto bg-[#4ECDC4] hover:bg-[#3ab5ac] text-white font-bold text-[14px] px-8 py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
      >
        <Play className="w-5 h-5" />
        {isWalking ? "WALKING MODE ON" : "START WALK MODE"}
      </Button>
    </Card>
  );
}
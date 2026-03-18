import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Heart, RefreshCw } from "lucide-react";
import { NavLink } from "react-router";

type HeartRateCardProps = {
  heartRate: number;
  minSafe: number;
  maxSafe: number;
  onRefresh: () => void;
};

export function HeartRateCard({ heartRate, minSafe, maxSafe, onRefresh }: HeartRateCardProps) {
  const isUnsafe = heartRate > 0 && (heartRate < minSafe || heartRate > maxSafe);

  return (
    <Card
      className={`p-5 border rounded-lg shadow-sm h-[280px] flex flex-col justify-between transition-colors ${
        isUnsafe ? "border-red-500 bg-red-50/30" : "border-[#E5E7EB] bg-white"
      }`}
    >
      <div>
        <p className="text-[14px] font-medium text-[#273240]">Heart Rate</p>
        <p className="text-[11px] text-[#627B87]">Safe Interval: {minSafe}-{maxSafe} BPM</p>
      </div>

      <div className="flex flex-col items-center justify-center flex-1">
        <Heart
          className={`w-10 h-10 mb-2 ${
            heartRate > 0
              ? isUnsafe
                ? "text-red-600 animate-bounce"
                : "text-[#FF6B6B] animate-pulse"
              : "text-[#E5E7EB]"
          }`}
        />

        <div className="flex items-baseline gap-1">
          <span className={`text-[48px] font-bold ${isUnsafe ? "text-red-600" : "text-[#273240]"}`}>
            {heartRate > 0 ? heartRate : "--"}
          </span>
          <span className="text-[16px] text-[#627B87]">BPM</span>
        </div>

        {isUnsafe && (
          <p className="text-[10px] text-red-600 font-bold uppercase tracking-tighter">Critical Value</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={onRefresh}
          size="sm"
          variant={isUnsafe ? "destructive" : "default"}
          className={`w-full flex gap-1.5 text-[12px] ${!isUnsafe ? "bg-[#707FDD] hover:bg-[#5a67ba]" : ""}`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Check
        </Button>

        <Button variant="outline" size="sm" className="w-full text-[12px]" asChild>
          <NavLink to="/history">History</NavLink>
        </Button>
      </div>
    </Card>
  );
}

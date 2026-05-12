import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { RefreshCw } from "lucide-react";
import { NavLink } from "react-router-dom";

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
        <p className="text-[18px] font-bold text-[#273240]">Heart Rate</p>
        <p className="text-[12px] text-[#627B87] mt-1 font-medium">Safe Interval: {minSafe}-{maxSafe} BPM</p>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 py-4">
        <div className="flex items-baseline gap-1">
          <span className={`text-[64px] font-bold ${isUnsafe ? "text-red-600" : "text-[#273240]"}`}>
            {heartRate > 0 ? heartRate : "--"}
          </span>
          <span className="text-[20px] text-[#627B87] font-semibold">BPM</span>
        </div>

        {isUnsafe && (
          <p className="text-[12px] text-red-600 font-bold uppercase tracking-widest mt-1">Critical Value</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button
          onClick={onRefresh}
          size="sm"
          variant={isUnsafe ? "destructive" : "default"}
          className={`w-full flex gap-2 text-[13px] font-semibold ${!isUnsafe ? "bg-[#707FDD] hover:bg-[#5a67ba]" : ""}`}
        >
          <RefreshCw className="w-4 h-4" />
          Check Now
        </Button>

        <Button variant="outline" size="sm" className="w-full text-[13px] font-semibold" asChild>
          <NavLink to="/dashboard/history">View History</NavLink>
        </Button>
      </div>
    </Card>
  );
}
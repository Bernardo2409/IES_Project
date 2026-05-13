import { Route } from "lucide-react";
import { Card } from "../ui/card";

type DistanceCardProps = {
  distance: number;
};

const kmGoal = 7;

export function DistanceCard({ distance }: DistanceCardProps) {
  const progress = Math.round((distance / kmGoal) * 100);

  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm h-[200px] flex flex-col justify-between group transition-all hover:shadow-md">
      <div className="flex justify-between items-center">
        <p className="text-[14px] font-semibold text-[#273240]">Distance</p>
        <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500 group-hover:scale-110 transition-transform">
          <Route className="w-6 h-6" />
        </div>
      </div>

      <div>
        <div className="flex items-baseline gap-2 mb-2">
          <p className="text-[24px] font-bold text-[#707FDD]">
            {distance.toFixed(1)}
          </p>
          <span className="text-[14px] text-[#627B87] font-normal ml-1">KM</span>
        </div>
        
        <div className="mt-4">
          <div className="w-full h-2 bg-[#F1F3F5] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#1B3A4B] rounded-full transition-all duration-1000" 
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <p className="text-[12px] text-[#627B87] mt-2">
            {progress}% of daily goal
          </p>
        </div>
      </div>
    </Card>
  );
}
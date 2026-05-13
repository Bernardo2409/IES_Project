import { Card } from "../ui/card";
import { Footprints } from "lucide-react";

type StepsCardProps = {
  steps: number; 
  goal?: number;
};

export function StepsCard({ steps, goal = 10000 }: StepsCardProps) {
  const percent = Math.round((steps / goal) * 100);
  
  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm h-[200px] flex flex-col justify-between group transition-all hover:shadow-md">
      <div className="flex justify-between items-center">
        <p className="text-[14px] font-semibold text-[#273240]">Steps Today</p>
        <div className="p-3 bg-[#707FDD]/10 rounded-lg text-[#707FDD] group-hover:scale-110 transition-transform">
          <Footprints className="w-6 h-6" />
        </div>
      </div>

      <div>
        <div className="flex items-baseline gap-2 mb-2">
          <p className="text-[24px] font-bold text-[#707FDD]">
            {steps.toLocaleString()}
          </p>
          <span className="text-[14px] text-[#627B87] font-normal ml-1">/ {goal.toLocaleString()}</span>
        </div>
        
        <div className="mt-4">
          <div className="w-full h-2 bg-[#F1F3F5] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#1B3A4B] rounded-full transition-all duration-1000" 
              style={{ width: `${Math.min(percent, 100)}%` }}
            />
          </div>
          <p className="text-[12px] text-[#627B87] mt-2">
            {percent}% completed
          </p>
        </div>
      </div>
    </Card>
  );
}
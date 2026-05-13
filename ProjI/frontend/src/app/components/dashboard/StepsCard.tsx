import { Card } from "../ui/card";
import { Footprints } from "lucide-react";

type StepsCardProps = {
  steps: number; 
  goal?: number;
};

export function StepsCard({ steps, goal = 10000 }: StepsCardProps) {
  const percent = Math.round((steps / goal) * 100);
  
  return (
    <Card className="p-6 rounded-[32px] bg-white/80 backdrop-blur-md border border-[#E0E9ED] shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-[200px] flex flex-col justify-between group transition-all hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-[#627B87] uppercase tracking-wider mb-1">Steps Today</p>
          <div className="h-1 w-12 bg-[#4CAF82] rounded-full" />
        </div>
        <div className="w-10 h-10 rounded-2xl bg-[#F1F3F5] flex items-center justify-center text-[#1B3A4B] group-hover:scale-110 transition-transform">
          <Footprints className="w-6 h-6" />
        </div>
      </div>

      <div>
        <div className="flex items-baseline gap-2">
          <p className="text-4xl font-black text-[#1B3A4B]">
            {steps.toLocaleString()}
          </p>
          <span className="text-sm font-bold text-[#627B87]">/ {goal.toLocaleString()}</span>
        </div>
        
        <div className="mt-4">
          <div className="flex justify-between text-[11px] font-bold text-[#627B87] mb-1 uppercase">
            <span>Progress</span>
            <span>{percent}%</span>
          </div>
          <div className="w-full h-2 bg-[#F1F3F5] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#1B3A4B] rounded-full transition-all duration-1000" 
              style={{ width: `${Math.min(percent, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
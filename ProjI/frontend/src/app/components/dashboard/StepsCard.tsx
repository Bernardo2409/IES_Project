// Altera a primeira linha para o import correto
import { Footprints } from "lucide-react"; 
import { Card } from "../ui/card";

type StepsCardProps = {
  steps: number; 
  goal?: number;
};

export function StepsCard({ steps, goal = 10000 }: StepsCardProps) {
  const percent = Math.round((steps / goal) * 100);
  
  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[176px]">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[14px] font-medium text-[#273240]">Steps</p>
        <Footprints className="w-4 h-4 text-[#707FDD]" />
      </div>
      <p className="text-[28px] font-bold text-[#273240] leading-none">
        {steps.toLocaleString()}
      </p>
      <p className="text-[11px] text-[#627B87] mt-2">{percent}% of {goal.toLocaleString()} goal</p>
    </Card>
  );
}
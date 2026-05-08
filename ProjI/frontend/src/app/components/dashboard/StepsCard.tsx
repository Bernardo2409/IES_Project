import { Card } from "../ui/card";

type StepsCardProps = {
  steps: number; 
  goal?: number;
};

export function StepsCard({ steps, goal = 10000 }: StepsCardProps) {
  const percent = Math.round((steps / goal) * 100);
  
  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[176px]">
      <div className="mb-2">
        <p className="text-[18px] font-bold text-[#273240]">Steps</p>
      </div>
      <p className="text-[32px] font-bold text-[#273240] leading-none mt-2">
        {steps.toLocaleString()}
      </p>
      <p className="text-[12px] text-[#627B87] mt-3 font-medium">{percent}% of {goal.toLocaleString()} goal</p>
    </Card>
  );
}
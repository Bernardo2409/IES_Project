import { Route } from "lucide-react";
import { Card } from "../ui/card";

type DistanceCardProps = {
  distance: number;
};

const kmGoal = 7;

export function DistanceCard({ distance }: DistanceCardProps) {
  const progress = Math.round((distance / kmGoal) * 100);

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[176px]">
      <div className="mb-2">
        <p className="text-[18px] font-bold text-[#273240]">Distance</p>
      </div>
      <p className="text-[32px] font-bold text-[#273240] leading-none mt-2">{distance} km</p>
      <p className="text-[12px] text-[#627B87] mt-3 font-medium">{progress}% of daily target</p>
    </Card>
  );
}
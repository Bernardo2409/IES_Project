import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface AchievementProps {
  title: string;
  description: string;
  tier: "Silver" | "Gold" | "Platinum";
  category?: string;
}

export function AchievementCard({ title, description, tier, category }: AchievementProps) {
  const borderColors = {
    Platinum: "border-[#D1D5DB]",
    Gold: "border-[#FDE047]",
    Silver: "border-[#E5E7EB]"
  };

  const badgeStyles = {
    Platinum: "bg-gradient-to-r from-[#E5E4E2] to-[#D1D5DB] text-[#4B5563]",
    Gold: "bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#78350F]",
    Silver: "bg-gradient-to-r from-[#F3F4F6] to-[#E5E7EB] text-[#4B5563]"
  };

  return (
    <Card className={`p-4 border ${borderColors[tier]} rounded-xl bg-white flex flex-col gap-2 hover:shadow-md transition-shadow relative overflow-hidden`}>
      <div className={`absolute top-0 right-0 px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-bl-lg shadow-sm ${badgeStyles[tier]}`}>
        {tier}
      </div>
      <div className="mt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-[#273240] leading-tight mb-1">{title}</h3>
          {category && (
            <Badge variant="outline" className="text-[11px]">{category}</Badge>
          )}
        </div>
        <p className="text-[11px] text-[#627B87] line-clamp-2">{description}</p>
      </div>
    </Card>
  );
}
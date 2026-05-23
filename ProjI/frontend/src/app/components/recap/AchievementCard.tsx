import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface AchievementProps {
  title: string;
  description: string;
  tier: "Silver" | "Gold" | "Diamond";
  category?: string;
  achieved: boolean;
  statusLabel: string;
}

export function AchievementCard({ title, description, tier, category, achieved, statusLabel }: AchievementProps) {
  const borderColors = {
    Diamond: "border-[#9AD7FF]",
    Gold: "border-[#FDE047]",
    Silver: "border-[#E5E7EB]"
  };

  const badgeStyles = {
    Diamond: "bg-gradient-to-r from-[#D8F3FF] to-[#9AD7FF] text-[#0F172A]",
    Gold: "bg-gradient-to-r from-[#FDE047] to-[#F59E0B] text-[#78350F]",
    Silver: "bg-gradient-to-r from-[#F3F4F6] to-[#E5E7EB] text-[#4B5563]"
  };

  return (
    <Card className={`p-4 border ${borderColors[tier]} rounded-xl flex flex-col gap-2 transition-all relative overflow-hidden ${achieved ? "bg-white shadow-md" : "bg-[#F8FAFB] opacity-80 border-dashed"}`}>
      <div className={`absolute top-0 right-0 px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-bl-lg shadow-sm ${badgeStyles[tier]}`}>
        {tier}
      </div>
      <div className="mt-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-[#273240] leading-tight mb-1">{title}</h3>
          {category && (
            <Badge variant="outline" className="text-[11px]">{category}</Badge>
          )}
        </div>
        <p className="text-[11px] text-[#627B87] line-clamp-2">{description}</p>
        <div className={`mt-3 rounded-lg px-3 py-2 text-[11px] font-medium ${achieved ? "bg-[#E8F5E9] text-[#2E7D32]" : "bg-[#EEF2F7] text-[#475569]"}`}>
          {statusLabel}
        </div>
      </div>
    </Card>
  );
}
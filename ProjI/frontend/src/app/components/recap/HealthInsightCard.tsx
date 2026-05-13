import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

interface InsightProps {
  insight: {
    category: string;
    status: string;
    message: string;
  };
}

export function HealthInsightCard({ insight }: InsightProps) {
  const statusColors: Record<string, string> = {
    excellent: "bg-green-50 border-green-200",
    good: "bg-blue-50 border-blue-200",
    warning: "bg-orange-50 border-orange-200",
  };
  
  const badgeColors: Record<string, string> = {
    excellent: "bg-green-100 text-green-800 border-green-200",
    good: "bg-blue-100 text-blue-800 border-blue-200",
    warning: "bg-orange-100 text-orange-800 border-orange-200",
  };

  return (
    <Card className={`p-2.5 rounded-xl border flex flex-col gap-1 ${statusColors[insight.status]}`}>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={`text-[9px] uppercase px-1.5 py-0 font-bold tracking-wider ${badgeColors[insight.status]}`}>
          {insight.status}
        </Badge>
        <h3 className="text-[13px] font-semibold text-[#273240]">{insight.category}</h3>
      </div>
      <p className="text-[11px] text-[#627B87] leading-tight line-clamp-2">{insight.message}</p>
    </Card>
  );
}
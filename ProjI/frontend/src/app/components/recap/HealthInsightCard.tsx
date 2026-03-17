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
    <Card className={`p-5 rounded-xl border ${statusColors[insight.status]}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[15px] font-semibold text-[#273240]">{insight.category}</h3>
        <Badge variant="outline" className={`text-[10px] uppercase px-2 py-0.5 ${badgeColors[insight.status]}`}>
          {insight.status}
        </Badge>
      </div>
      <p className="text-[13px] text-[#627B87] leading-relaxed">{insight.message}</p>
    </Card>
  );
}
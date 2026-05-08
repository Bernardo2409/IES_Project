import { Card } from "../ui/card";

const statusMetrics = [
  { label: "Stress", score: 61, colorClass: "bg-[#FF9D5C]" },
  { label: "Recovery", score: 92, colorClass: "bg-[#4ECDC4]" },
];

export function StatusCard() {
  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[192px] overflow-hidden">
      <p className="text-[18px] font-bold text-[#273240] mb-4">Status</p>

      <div className="space-y-4">
        {statusMetrics.map((metric) => (
          <div key={metric.label}>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[13px] text-[#273240] font-semibold">{metric.label}</p>
              <p className="text-[13px] text-[#627B87]">{metric.score}%</p>
            </div>
            <div className="h-2.5 rounded-full bg-[#EEF1F5] overflow-hidden">
              <div
                className={`h-full rounded-full ${metric.colorClass}`}
                style={{ width: `${metric.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
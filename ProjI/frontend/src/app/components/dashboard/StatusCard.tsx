import { Card } from "../ui/card";
import { ShieldCheck } from "lucide-react";

const statusMetrics = [
  { label: "Stress", score: 61 },
  { label: "Recovery", score: 92 },
];

export function StatusCard() {
  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm h-[220px] flex flex-col justify-between group transition-all hover:shadow-md">
      <div className="flex justify-between items-center">
        <p className="text-[14px] font-semibold text-[#273240]">Body Status</p>
        <div className="p-3 bg-[#4CAF82]/10 rounded-lg text-[#4CAF82] group-hover:scale-110 transition-transform">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

      <div className="space-y-4 mt-4">
        {statusMetrics.map((metric) => (
          <div key={metric.label}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-[12px] font-semibold text-[#627B87]">{metric.label}</p>
              <p className="text-[14px] font-bold text-[#273240]">{metric.score}%</p>
            </div>
            <div className="h-2 rounded-full bg-[#F1F3F5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B3A4B] transition-all duration-1000"
                style={{ width: `${metric.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
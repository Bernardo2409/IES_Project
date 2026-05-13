import { Card } from "../ui/card";
import { ShieldCheck } from "lucide-react";

const statusMetrics = [
  { label: "Stress", score: 61 },
  { label: "Recovery", score: 92 },
];

export function StatusCard() {
  return (
    <Card className="p-6 rounded-[32px] bg-white/80 backdrop-blur-md border border-[#E0E9ED] shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-[220px] flex flex-col justify-between group transition-all hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-[#627B87] uppercase tracking-wider mb-1">Body Status</p>
          <div className="h-1 w-12 bg-[#4CAF82] rounded-full" />
        </div>
        <div className="w-10 h-10 rounded-2xl bg-[#F1F3F5] flex items-center justify-center text-[#1B3A4B] group-hover:scale-110 transition-transform">
          <ShieldCheck className="w-6 h-6" />
        </div>
      </div>

      <div className="space-y-4 mt-4">
        {statusMetrics.map((metric) => (
          <div key={metric.label}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-bold text-[#1B3A4B] uppercase tracking-tight">{metric.label}</p>
              <p className="text-xs font-black text-[#627B87]">{metric.score}%</p>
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
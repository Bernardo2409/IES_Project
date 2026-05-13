import { Activity, Droplets } from "lucide-react";
import { Card } from "../ui/card";

type Spo2CardProps = {
  metrics: any[];
};

export function Spo2Card({ metrics }: Spo2CardProps) {
  const hasData = metrics && metrics.length > 0;

  return (
    <Card className="p-6 rounded-[32px] bg-white/80 backdrop-blur-md border border-[#E0E9ED] shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-[240px] flex flex-col justify-between group transition-all hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-[#627B87] uppercase tracking-wider mb-1">Blood Oxygen</p>
          <div className="h-1 w-12 bg-sky-500 rounded-full" />
        </div>
        <div className="w-10 h-10 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-500 group-hover:scale-110 transition-transform">
          <Droplets className="w-6 h-6" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        {hasData ? (
          metrics.map((metric) => (
            <div
              key={metric.id}
              className="p-4 rounded-2xl bg-white border border-[#F1F3F5] flex flex-col justify-center shadow-sm"
            >
              <div className="flex items-center gap-2 mb-1">
                <Activity className="w-3 h-3 text-sky-500" />
                <p className="text-[10px] font-black text-[#627B87] uppercase tracking-widest">{metric.label}</p>
              </div>
              <p className="text-2xl font-black text-[#1B3A4B]">{metric.value}</p>
            </div>
          ))
        ) : (
          <div className="col-span-2 flex items-center justify-center bg-[#F8FAFB] rounded-2xl border border-dashed border-[#E0E9ED] h-24">
            <p className="text-xs text-[#9CA3AF] font-bold uppercase tracking-wider">Syncing SpO2...</p>
          </div>
        )}
      </div>
    </Card>
  );
}
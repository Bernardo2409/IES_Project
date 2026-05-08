import { Activity } from "lucide-react";
import { Card } from "../ui/card";

type Spo2CardProps = {
  metrics: any[];
};

export function Spo2Card({ metrics }: Spo2CardProps) {
  const hasData = metrics && metrics.length > 0;

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[200px] flex flex-col">
      <div className="mb-4">
        <p className="text-[18px] font-bold text-[#273240]">Blood Oxygen (SpO2)</p>
      </div>

      <div className="grid grid-cols-2 gap-4 flex-1">
        {hasData ? (
          metrics.map((metric) => (
            <div
              key={metric.id}
              className="p-3 rounded-xl bg-[#F8FAFC] border border-[#F1F2F7] flex flex-col justify-center"
            >
              <div className="flex items-center gap-2 mb-2">
                <Activity className="w-4 h-4 text-[#3B82F6]" />
                <p className="text-[12px] font-bold text-[#627B87] uppercase tracking-wider">{metric.label}</p>
              </div>
              <p className="text-[28px] font-bold text-[#273240]">{metric.value}</p>
            </div>
          ))
        ) : (
          <div className="col-span-2 flex items-center justify-center bg-[#F9FAFB] rounded-xl border border-dashed border-[#E5E7EB]">
            <p className="text-[12px] text-[#9CA3AF] font-medium">Waiting for readings...</p>
          </div>
        )}
      </div>
    </Card>
  );
}
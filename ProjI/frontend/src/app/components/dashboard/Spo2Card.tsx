import { Activity, Droplet } from "lucide-react";
import { Card } from "../ui/card";

// Definimos o tipo para as métricas que vêm do servidor ou estado pai
export type Spo2Metric = {
  id: number;
  label: string;
  value: string;
  icon: any;
};

type Spo2CardProps = {
  metrics: Spo2Metric[];
};

export function Spo2Card({ metrics }: Spo2CardProps) {
  return (
    <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[280px]">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[14px] font-medium text-[#273240]">SpO2</p>
        <Activity className="w-4 h-4 text-[#3B82F6]" />
      </div>
      <div className="space-y-3">
        {metrics.length > 0 ? (
          metrics.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#EFF6FF] rounded-full flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#3B82F6]" />
                  </div>
                  <span className="text-[12px] text-[#273240]">{item.label}</span>
                </div>
                <span className="text-[11px] font-medium text-[#273240]">{item.value}</span>
              </div>
            );
          })
        ) : (
          <p className="text-[12px] text-[#627B87] text-center mt-10">No data available</p>
        )}
      </div>
    </Card>
  );
}
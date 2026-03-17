import { ChevronUp, Minus } from "lucide-react";
import { Card } from "../ui/card";

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  comparison: string;
  isBetter: boolean | null;
  icon: React.ReactNode;
}

export function StatCard({ title, value, unit, comparison, isBetter, icon }: StatCardProps) {
  const isBaseline = comparison === "-";
  
  return (
    <Card className={`p-6 border rounded-xl shadow-sm transition-all duration-300 ${isBetter ? 'border-[#707FDD]/30 bg-[#707FDD]/5' : 'border-[#E5E7EB] bg-white'}`}>
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-white rounded-lg shadow-sm">
          {icon}
        </div>
        <p className="text-[13px] font-semibold text-[#273240] uppercase tracking-wider">{title}</p>
      </div>
      <p className="text-[32px] font-bold text-[#273240] mb-2">
        {value} {unit && <span className="text-[16px] font-normal text-[#627B87]">{unit}</span>}
      </p>
      <div className="flex items-center gap-1 text-[12px] font-medium text-[#627B87]">
        {!isBaseline ? (
          <>
            {isBetter ? <ChevronUp className="w-4 h-4 text-green-500" /> : null}
            <span className={isBetter ? "text-green-600" : "text-slate-700"}>{comparison}</span> vs previous
          </>
        ) : (
          <><Minus className="w-4 h-4" /> Baseline week</>
        )}
      </div>
    </Card>
  );
}
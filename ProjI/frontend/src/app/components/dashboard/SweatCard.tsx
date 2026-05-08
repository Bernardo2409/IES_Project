import { Droplets, TrendingDown, TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "../ui/card";

type SweatCardProps = {
  history: any[];
};

export function SweatCard({ history }: SweatCardProps) {
  const hasData = history && history.length > 0;
  const yesterday = hasData ? history[history.length - 1] : { currentWeekMl: 0, lastWeekMl: 0 };

  const currentAvg = hasData
    ? history.reduce((sum, point) => sum + point.currentWeekMl, 0) / history.length
    : 0;
  const previousAvg = hasData
    ? history.reduce((sum, point) => sum + point.lastWeekMl, 0) / history.length
    : 1;

  const variation = ((currentAvg - previousAvg) / previousAvg) * 100;
  const isHigher = variation > 0;

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[320px] overflow-hidden flex flex-col">
      <div className="mb-4">
        <p className="text-[18px] font-bold text-[#273240]">Sweat Loss</p>
        <p className="text-[12px] text-[#627B87] mt-1 font-medium">Hydration impact from activity</p>
      </div>

      <div className="mb-4">
        <p className="text-[11px] uppercase font-bold tracking-wider text-[#9CA3AF]">Yesterday</p>
        <div className="text-[32px] font-bold text-[#273240] leading-none mt-1">{yesterday.currentWeekMl} ml</div>
        <div className="flex items-center gap-1.5 mt-2">
          {isHigher ? (
            <TrendingUp className="w-4 h-4 text-[#DC2626]" />
          ) : (
            <TrendingDown className="w-4 h-4 text-[#16A34A]" />
          )}
          <span className={`text-[12px] font-semibold ${isHigher ? "text-[#DC2626]" : "text-[#16A34A]"}`}>
            {Math.abs(variation).toFixed(1)}% vs last week
          </span>
        </div>
      </div>

      <div className="h-[120px] mt-auto">
      {hasData ? (
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: "#627B87", fontSize: 11, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: '12px',
                fontWeight: 'bold'
              }}
              formatter={(value: number) => [`${value} ml`, "Loss"]}
            />
            <Line
              type="monotone"
              dataKey="currentWeekMl"
              stroke="#3B82F6"
              strokeWidth={3}
              dot={{ fill: "#3B82F6", r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full flex items-center justify-center bg-[#F9FAFB] rounded border border-dashed border-[#E5E7EB]">
          <p className="text-[12px] text-[#9CA3AF] font-medium">No historical data</p>
        </div>
      )}
      </div>
    </Card>
  );
}
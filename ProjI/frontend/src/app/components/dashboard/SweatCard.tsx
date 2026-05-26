import { Droplets } from "lucide-react";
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
  const weeklyTotal = hasData
    ? history.reduce((sum, entry) => sum + (Number(entry?.currentWeekMl) || 0), 0)
    : 0;

  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm h-[350px] flex flex-col justify-between group transition-all hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-400/10 rounded-lg text-orange-500">
            <Droplets className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#273240]">Sweat Loss</p>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex flex-col gap-1">
          <span className="text-[14px] text-[#627B87] font-normal">Current Week</span>
          <p className="text-[24px] font-bold text-[#707FDD]">
            {Math.round(weeklyTotal)}
            <span className="text-[14px] text-[#627B87] font-normal ml-1">ML</span>
          </p>
        </div>
      </div>

      <div className="h-[120px] mt-6">
      {hasData ? (
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: "#627B87", fontSize: 8, fontWeight: 600 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              tickFormatter={(value, index) =>
                index === 0 || index === history.length - 1 ? value : ""
              }
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                border: "1px solid #E5E7EB",
                borderRadius: "8px",
                fontSize: '12px',
                fontWeight: '600',
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
              }}
              formatter={(value: number) => [`${value} ml`, "Loss"]}
            />
            <Line
              type="monotone"
              dataKey="currentWeekMl"
              stroke="#F59E0B"
              strokeWidth={3}
              dot={{ fill: "#F59E0B", r: 4, strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full flex items-center justify-center bg-[#F8FAFB] rounded-lg border border-dashed border-[#E5E7EB]">
          <p className="text-[12px] text-[#627B87] font-medium">No history yet</p>
        </div>
      )}
      </div>
    </Card>
  );
}
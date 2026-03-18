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

const sweatWeeklyData = [
  { day: "Mon", currentWeekMl: 1480, lastWeekMl: 1550 },
  { day: "Tue", currentWeekMl: 1610, lastWeekMl: 1580 },
  { day: "Wed", currentWeekMl: 1725, lastWeekMl: 1660 },
  { day: "Thu", currentWeekMl: 1570, lastWeekMl: 1605 },
  { day: "Fri", currentWeekMl: 1840, lastWeekMl: 1710 },
  { day: "Sat", currentWeekMl: 1655, lastWeekMl: 1680 },
  { day: "Sun", currentWeekMl: 1520, lastWeekMl: 1590 },
];

export function SweatCard() {
  const yesterday = sweatWeeklyData[sweatWeeklyData.length - 1];

  const currentAvg =
    sweatWeeklyData.reduce((sum, point) => sum + point.currentWeekMl, 0) / sweatWeeklyData.length;
  const previousAvg =
    sweatWeeklyData.reduce((sum, point) => sum + point.lastWeekMl, 0) / sweatWeeklyData.length;

  const variation = ((currentAvg - previousAvg) / previousAvg) * 100;
  const isHigher = variation > 0;

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[320px] overflow-hidden flex flex-col">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-[14px] font-medium text-[#273240]">Sweat Loss</p>
          <p className="text-[11px] text-[#627B87]">Hydration impact from recent activity</p>
        </div>
        <Droplets className="w-4 h-4 text-[#3B82F6]" />
      </div>

      <div className="mb-2">
        <p className="text-[11px] uppercase tracking-wide text-[#627B87]">Yesterday</p>
        <div className="text-[28px] font-bold text-[#273240] leading-none mt-1">{yesterday.currentWeekMl} ml</div>
        <div className="flex items-center gap-1 mt-1.5">
          {isHigher ? (
            <TrendingUp className="w-3.5 h-3.5 text-[#DC2626]" />
          ) : (
            <TrendingDown className="w-3.5 h-3.5 text-[#16A34A]" />
          )}
          <span className={`text-[11px] ${isHigher ? "text-[#DC2626]" : "text-[#16A34A]"}`}>
            {Math.abs(variation).toFixed(1)}% vs previous week average
          </span>
        </div>
      </div>

      <div className="h-[130px] mt-1">
      <ResponsiveContainer width="100%" height={130}>
        <LineChart data={sweatWeeklyData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fill: "#627B87", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #E5E7EB",
              borderRadius: "8px",
            }}
            formatter={(value: number) => [`${value} ml`, ""]}
          />
          <Line
            type="monotone"
            dataKey="currentWeekMl"
            name="This week"
            stroke="#3B82F6"
            strokeWidth={2.5}
            dot={{ fill: "#3B82F6", r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="lastWeekMl"
            name="Last week"
            stroke="#CBD5E1"
            strokeWidth={2.5}
            dot={{ fill: "#CBD5E1", r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
      </div>

      <p className="mt-auto pt-2 text-[10px] text-[#627B87] leading-snug">
        Higher sweat loss can increase overnight dehydration and worsen morning fatigue.
      </p>
    </Card>
  );
}

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../ui/card";
import type { WeeklyDataPoint } from "./types";

type WeeklySleepChartProps = {
  data: WeeklyDataPoint[];
};

export function WeeklySleepChart({ data }: WeeklySleepChartProps) {
  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
      <h3 className="text-[18px] font-semibold text-[#273240] mb-4">Weekly Sleep Duration</h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="day" tick={{ fill: "#627B87", fontSize: 12 }} />
          <YAxis tick={{ fill: "#627B87", fontSize: 12 }} domain={[0, 10]} />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #E5E7EB",
              borderRadius: "8px",
            }}
          />
          <Bar dataKey="hours" fill="#707FDD" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../ui/card";
import type { WeeklyDataPoint } from "./types";

type WeeklySleepChartProps = {
  data: WeeklyDataPoint[];
};

export function WeeklySleepChart({ data }: WeeklySleepChartProps) {
  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm mb-5">
      <h3 className="text-[16px] font-semibold text-[#273240] mb-3">Weekly Sleep Duration</h3>
      <ResponsiveContainer width="100%" height={200}>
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
          <Bar dataKey="hours" fill="#707FDD" radius={[8, 8, 0, 0]}>
            <LabelList
              dataKey="hours"
              position="top"
              formatter={(value: number) => `${value}h`}
              style={{ fill: "#273240", fontSize: 11, fontWeight: 600 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

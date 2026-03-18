import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../ui/card";
import type { StagePoint } from "./types";

type SleepStageChartProps = {
  data: StagePoint[];
};

export function SleepStageChart({ data }: SleepStageChartProps) {
  return (
    <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm mb-8">
      <h3 className="text-[18px] font-semibold text-[#273240] mb-4">Last Night's Sleep Stages</h3>
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="time" tick={{ fill: "#627B87", fontSize: 11 }} interval={3} />
          <YAxis
            tick={{ fill: "#627B87", fontSize: 12 }}
            ticks={[1, 2, 3, 4]}
            tickFormatter={(value) => {
              const stages = ["", "Awake", "Light", "REM", "Deep"];
              return stages[value];
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #E5E7EB",
              borderRadius: "8px",
            }}
            formatter={(value: number) => {
              const stages = ["", "Awake", "Light", "REM", "Deep"];
              return stages[value];
            }}
          />
          <Area type="stepAfter" dataKey="value" stroke="#FFB347" fill="#FFB347" fillOpacity={0.3} />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}

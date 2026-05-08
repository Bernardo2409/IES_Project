import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card } from "../ui/card";
import type { StagePoint } from "./types";

type SleepStageChartProps = {
  data: StagePoint[];
};

export function SleepStageChart({ data }: SleepStageChartProps) {
  return (
    <div className="p-4 flex flex-col flex-1">
      <h3 className="text-[16px] font-semibold text-[#273240] mb-2">Last Night's Sleep Stages</h3>
      <div className="flex-1 min-h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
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
      </div>
    </div>
  );
}

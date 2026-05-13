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
  const yesterday = hasData ? history[history.length - 1] : { currentWeekMl: 0, lastWeekMl: 0 };

  return (
    <Card className="p-6 rounded-[32px] bg-white/80 backdrop-blur-md border border-[#E0E9ED] shadow-[0_8px_30px_rgb(0,0,0,0.04)] h-[350px] flex flex-col justify-between group transition-all hover:shadow-lg">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-[#627B87] uppercase tracking-wider mb-1">Sweat Loss</p>
          <div className="h-1 w-12 bg-orange-400 rounded-full" />
        </div>
        <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-400 group-hover:scale-110 transition-transform">
          <Droplets className="w-6 h-6" />
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <p className="text-4xl font-black text-[#1B3A4B]">
            {yesterday.currentWeekMl}
          </p>
          <span className="text-sm font-bold text-[#627B87]">ML</span>
        </div>
      </div>

      <div className="h-[120px] mt-6">
      {hasData ? (
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E0E9ED" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: "#A0B4BE", fontSize: 10, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(4px)",
                border: "1px solid #E0E9ED",
                borderRadius: "16px",
                fontSize: '11px',
                fontWeight: '900',
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)"
              }}
              formatter={(value: number) => [`${value} ml`, "Loss"]}
            />
            <Line
              type="monotone"
              dataKey="currentWeekMl"
              stroke="#F59E0B"
              strokeWidth={4}
              dot={{ fill: "#F59E0B", r: 4, strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-full flex items-center justify-center bg-[#F8FAFB] rounded-[24px] border border-dashed border-[#E0E9ED]">
          <p className="text-[10px] text-[#A0B4BE] font-black uppercase tracking-widest">No history yet</p>
        </div>
      )}
      </div>
    </Card>
  );
}
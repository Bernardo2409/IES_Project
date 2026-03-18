import { Brain, HeartPulse } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "../ui/card";
import type { NightProfile } from "./types";

type SleepRecoveryCorrelationChartProps = {
  profile: NightProfile;
};

export function SleepRecoveryCorrelationChart({ profile }: SleepRecoveryCorrelationChartProps) {
  const riskWindows = profile.recoverySignals.filter(
    (point) => point.stress >= 70 && point.spo2 <= 93,
  ).length;

  const qualityLabel =
    profile.quality >= 85
      ? "Good recovery pattern"
      : profile.quality >= 75
        ? "Moderate recovery"
        : "Low recovery pattern";

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-3">
        <div>
          <h3 className="text-[16px] font-semibold text-[#273240]">SpO2 vs Stress Correlation</h3>
          <p className="text-[12px] text-[#627B87] mt-1">
            Correlate oxygen saturation drops with anxiety peaks during the previous night.
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <div className="flex items-center gap-1.5 text-[#2563EB]">
            <HeartPulse className="w-4 h-4" />
            <span>Avg SpO2 {profile.spo2Avg}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#DC2626]">
            <Brain className="w-4 h-4" />
            <span>Avg Stress {profile.stressAvg}/100</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={profile.recoverySignals}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="time" tick={{ fill: "#627B87", fontSize: 11 }} />
          <YAxis
            yAxisId="spo2"
            domain={[88, 100]}
            tick={{ fill: "#2563EB", fontSize: 11 }}
            tickFormatter={(value) => `${value}%`}
          />
          <YAxis
            yAxisId="stress"
            orientation="right"
            domain={[0, 100]}
            tick={{ fill: "#DC2626", fontSize: 11 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "white",
              border: "1px solid #E5E7EB",
              borderRadius: "8px",
            }}
          />
          <Legend />
          <ReferenceArea yAxisId="spo2" y1={88} y2={93} fill="#DBEAFE" fillOpacity={0.35} />
          <ReferenceArea yAxisId="stress" y1={70} y2={100} fill="#FEE2E2" fillOpacity={0.25} />
          <Line
            yAxisId="spo2"
            dataKey="spo2"
            name="SpO2 (%)"
            stroke="#2563EB"
            strokeWidth={2.5}
            dot={{ r: 2.5 }}
            activeDot={{ r: 4 }}
            type="monotone"
          />
          <Line
            yAxisId="stress"
            dataKey="stress"
            name="Stress / Anxiety"
            stroke="#DC2626"
            strokeWidth={2.5}
            dot={{ r: 2.5 }}
            activeDot={{ r: 4 }}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
        <p className="text-[12px] text-[#273240] font-medium">Correlation Insight</p>
        <p className="text-[11px] text-[#627B87] mt-1 leading-5">
          {qualityLabel}: {riskWindows} high-risk windows detected where stress rose while SpO2 dropped.
          This pattern is associated with non-restorative sleep despite longer total duration.
        </p>
      </div>
    </Card>
  );
}

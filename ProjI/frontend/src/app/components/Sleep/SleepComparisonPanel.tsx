import { ArrowDownRight, ArrowUpRight, BookOpen } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "../ui/card";
import type { ComparisonBarPoint, NightProfile } from "./types";

type SleepComparisonPanelProps = {
  nightProfiles: NightProfile[];
  firstNightId: string;
  secondNightId: string;
  firstProfile: NightProfile;
  secondProfile: NightProfile;
  deepSleepDelta: number;
  qualityDelta: number;
  comparisonBars: ComparisonBarPoint[];
  onFirstNightChange: (id: string) => void;
  onSecondNightChange: (id: string) => void;
};

export function SleepComparisonPanel({
  nightProfiles,
  firstNightId,
  secondNightId,
  firstProfile,
  secondProfile,
  deepSleepDelta,
  qualityDelta,
  comparisonBars,
  onFirstNightChange,
  onSecondNightChange,
}: SleepComparisonPanelProps) {
  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm mb-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-[18px] font-bold text-[#273240]">Compare Any Two Days</h3>
          <p className="text-[13px] text-[#627B87] mt-1">
            Choose two days to compare deep sleep, quality, and recovery impact.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-[12px] text-[#627B87]">
            Day A
            <select
              value={firstNightId}
              onChange={(event) => onFirstNightChange(event.target.value)}
              className="ml-2 rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-[13px] text-[#273240]"
            >
              {nightProfiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.dayLabel}
                </option>
              ))}
            </select>
          </label>

          <label className="text-[12px] text-[#627B87]">
            Day B
            <select
              value={secondNightId}
              onChange={(event) => onSecondNightChange(event.target.value)}
              className="ml-2 rounded-md border border-[#E5E7EB] bg-white px-2 py-1 text-[13px] text-[#273240]"
            >
              {nightProfiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.dayLabel}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <Card className="p-3 border border-[#E5E7EB] rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-[#627B87]">Day A</p>
          <p className="text-[16px] font-bold text-[#273240] mt-1">{firstProfile.dayLabel}</p>
          <p className="text-[12px] text-[#627B87]">{firstProfile.badge}</p>
        </Card>
        <Card className="p-3 border border-[#E5E7EB] rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-[#627B87]">Deep Sleep</p>
          <p className="text-[22px] font-bold text-[#273240]">{firstProfile.deepPercent}%</p>
          <p
            className={`text-[11px] mt-1 flex items-center gap-1 ${
              deepSleepDelta >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {deepSleepDelta >= 0 ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <ArrowDownRight className="w-3.5 h-3.5" />
            )}
            {Math.abs(deepSleepDelta)} pts vs {secondProfile.dayLabel}
          </p>
        </Card>
        <Card className="p-3 border border-[#E5E7EB] rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-[#627B87]">Quality Score</p>
          <p className="text-[22px] font-bold text-[#273240]">{firstProfile.quality}%</p>
          <p className={`text-[11px] mt-1 ${qualityDelta >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
            {qualityDelta >= 0 ? "+" : ""}
            {qualityDelta} vs {secondProfile.dayLabel}
          </p>
        </Card>
        <Card className="p-3 border border-[#E5E7EB] rounded-xl">
          <p className="text-[11px] uppercase tracking-wider text-[#627B87]">Focus Risk Next Day</p>
          <p className="text-[22px] font-bold text-[#273240]">{firstProfile.focusRisk}</p>
          <p className="text-[11px] mt-1 text-[#627B87]">
            {firstProfile.awakenings} awakenings · {firstProfile.totalHours}h sleep
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card className="p-3 border border-[#E5E7EB] rounded-xl">
          <h4 className="text-[16px] font-semibold text-[#273240] mb-3">Stage Timeline ({firstProfile.dayLabel})</h4>
          <ResponsiveContainer width="100%" height={185}>
            <AreaChart data={firstProfile.stages}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="time" tick={{ fill: "#627B87", fontSize: 11 }} interval={2} />
              <YAxis
                tick={{ fill: "#627B87", fontSize: 11 }}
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
              <Area type="stepAfter" dataKey="value" stroke="#FFB347" fill="#FFB347" fillOpacity={0.32} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-3 border border-[#E5E7EB] rounded-xl">
          <h4 className="text-[16px] font-semibold text-[#273240] mb-3">Night-to-Night Comparison</h4>
          <ResponsiveContainer width="100%" height={185}>
            <BarChart data={comparisonBars}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="metric" tick={{ fill: "#627B87", fontSize: 11 }} />
              <YAxis tick={{ fill: "#627B87", fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #E5E7EB",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="nightA" name={firstProfile.dayLabel} fill="#EF4444" radius={[6, 6, 0, 0]} />
              <Bar dataKey="nightB" name={secondProfile.dayLabel} fill="#4ECDC4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <Card className="mt-4 p-3 border border-[#E5E7EB] rounded-xl bg-[#F8FAFC]">
        <div className="flex items-start gap-3">
          <BookOpen className="w-5 h-5 text-[#273240] mt-0.5" />
          <div>
            <p className="text-[13px] font-semibold text-[#273240]">Student Insight</p>
            <p className="text-[12px] text-[#627B87] mt-1 leading-5">
              Deep sleep is {firstProfile.deepPercent}% on {firstProfile.dayLabel} versus {secondProfile.deepPercent}% on
              {" "}
              {secondProfile.dayLabel}. This difference can reduce physical and cognitive recovery and can increase
              fatigue accumulation across exam weeks.
            </p>
          </div>
        </div>
      </Card>
    </Card>
  );
}

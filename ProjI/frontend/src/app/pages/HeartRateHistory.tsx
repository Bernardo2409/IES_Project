import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { readingApi } from "../api";

type HeartRateEntry = {
  value: number;
  recordedAt: string;
};

export default function HeartRateHistory() {
  const [history, setHistory] = useState<HeartRateEntry[]>([]);
  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;

  const loadHistory = async () => {
    try {
      const data = await readingApi.getHistory('HEART_RATE');
      const formattedHistory = data.map((item: any) => ({
        value: item.value,
        recordedAt: item.measuredAt,
      }));
      setHistory(formattedHistory);
    } catch (err) {
      console.error("Error loading history:", err);
    }
  };

  useEffect(() => {
    loadHistory();

    const interval = setInterval(() => {
      loadHistory();
    }, 2000);

    const handleUserChange = () => {
      loadHistory();
    };

    window.addEventListener("userChanged", handleUserChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("userChanged", handleUserChange);
    };
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("heartRateHistory");
    setHistory([]);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const chartData = [...history]
    .reverse()
    .map((entry, index) => ({
      index: index + 1,
      bpm: entry.value,
      label: formatDate(entry.recordedAt),
    }));

  const averageBpm =
    history.length > 0
      ? Math.round(history.reduce((acc, entry) => acc + entry.value, 0) / history.length)
      : 0;

  const maxBpm = history.length > 0 ? Math.max(...history.map((entry) => entry.value)) : 0;
  const minBpm = history.length > 0 ? Math.min(...history.map((entry) => entry.value)) : 0;

  return (
    <div className="p-8 bg-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-[24px] font-semibold text-[#273240]">Heart Rate History</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <NavLink to="/dashboard">
              <ArrowLeft className="w-4 h-4" />
              Back
            </NavLink>
          </Button>
          <Button variant="outline" size="sm" onClick={clearHistory}>
            Clear history
          </Button>
        </div>
      </div>

      {history.length === 0 ? (
        <Card className="p-6 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
          <p className="text-[14px] text-[#627B87]">There are currently no values registered, click on “Check Heart Rate” in the dashboard.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87]">Average</p>
              <p className="text-[24px] font-bold text-[#273240]">{averageBpm} BPM</p>
            </Card>
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87]">Minimum</p>
              <p className="text-[24px] font-bold text-[#1F9D55]">{minBpm} BPM</p>
            </Card>
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87]">Maximum</p>
              <p className="text-[24px] font-bold text-[#DC2626]">{maxBpm} BPM</p>
            </Card>
          </div>

          <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
            <h2 className="text-[16px] font-semibold text-[#273240] mb-3">Heart Rate Trend</h2>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="index"
                  tick={{ fill: "#627B87", fontSize: 11 }}
                  label={{ value: "Reading", position: "insideBottom", offset: -5, fill: "#627B87", fontSize: 11 }}
                />
                <YAxis
                  tick={{ fill: "#627B87", fontSize: 11 }}
                  label={{ value: "BPM", angle: -90, position: "insideLeft", fill: "#627B87", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #E5E7EB",
                    borderRadius: "8px",
                  }}
                  formatter={(value: number) => [`${value} BPM`, "Heart Rate"]}
                  labelFormatter={(label: number) => {
                    const point = chartData.find((item) => item.index === label);
                    return point ? `Reading #${label} - ${point.label}` : `Reading #${label}`;
                  }}
                />
                <ReferenceArea y1={MIN_SAFE_HR} y2={MAX_SAFE_HR} fill="#DCFCE7" fillOpacity={0.45} />
                <Line
                  type="monotone"
                  dataKey="bpm"
                  stroke="#707FDD"
                  strokeWidth={3}
                  dot={{ r: 3, fill: "#707FDD" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <p className="mt-2 text-[12px] text-[#627B87]">
              The green area marks the safe interval ({MIN_SAFE_HR}-{MAX_SAFE_HR} BPM).
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}

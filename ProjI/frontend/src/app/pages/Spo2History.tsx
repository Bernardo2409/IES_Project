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

type Spo2Entry = {
  value: number;
  recordedAt: string;
};

export default function Spo2History() {
  const [history, setHistory] = useState<Spo2Entry[]>([]);
  const MIN_SAFE_SPO2 = 95;
  const MAX_SAFE_SPO2 = 100;

  const loadHistory = async () => {
    try {
      const data = await readingApi.getHistory('SPO2');
      const formattedHistory = data.map((item: any) => ({
        value: item.value,
        recordedAt: item.measured_at || item.measuredAt,
      }));
      setHistory(formattedHistory);
    } catch (err) {
      console.error("Error loading SPO2 history:", err);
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
      spo2: entry.value,
      label: formatDate(entry.recordedAt),
    }));

  const averageSpo2 =
    history.length > 0
      ? Math.round(history.reduce((acc, entry) => acc + entry.value, 0) / history.length * 10) / 10
      : 0;

  const maxSpo2 = history.length > 0 ? Math.max(...history.map((entry) => entry.value)) : 0;
  const minSpo2 = history.length > 0 ? Math.min(...history.map((entry) => entry.value)) : 0;

  const lowReadings = history.filter((entry) => entry.value < MIN_SAFE_SPO2).length;

  return (
    <div className="p-8 bg-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-[24px] font-semibold text-[#273240]">Blood Oxygen (SpO2) History</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <NavLink to="/">
              <ArrowLeft className="w-4 h-4" />
              Back
            </NavLink>
          </Button>
          <Button variant="outline" size="sm" onClick={clearHistory}>
            Clear
          </Button>
        </div>
      </div>

      {history.length === 0 ? (
        <Card className="p-12 text-center border border-[#E5E7EB] rounded-xl">
          <p className="text-[#627B87]">No SpO2 readings recorded yet.</p>
        </Card>
      ) : (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">Average</p>
              <p className="text-[28px] font-bold text-[#3B82F6] mt-2">{averageSpo2}%</p>
            </Card>
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">Maximum</p>
              <p className="text-[28px] font-bold text-[#16A34A] mt-2">{maxSpo2}%</p>
            </Card>
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">Minimum</p>
              <p className="text-[28px] font-bold text-[#DC2626] mt-2">{minSpo2}%</p>
            </Card>
            <Card className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">Total Readings</p>
              <p className="text-[28px] font-bold text-[#707FDD] mt-2">{history.length}</p>
            </Card>
          </div>

          {/* Alert if low readings */}
          {lowReadings > 0 && (
            <Card className="p-4 mb-6 border border-[#FCA5A5] bg-[#FEF2F2] rounded-lg">
              <p className="text-[#DC2626] font-semibold">
                ⚠️ {lowReadings} reading{lowReadings > 1 ? 's' : ''} below {MIN_SAFE_SPO2}% (normal range: {MIN_SAFE_SPO2}-{MAX_SAFE_SPO2}%)
              </p>
            </Card>
          )}

          {/* Chart */}
          <Card className="p-6 border border-[#E5E7EB] rounded-lg bg-white shadow-sm mb-6">
            <h2 className="text-[16px] font-semibold text-[#273240] mb-4">SpO2 Trend</h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={chartData}
                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="index"
                  tick={{ fontSize: 12, fill: "#627B87" }}
                  axisLine={{ stroke: "#E5E7EB" }}
                />
                <YAxis
                  domain={[90, 100]}
                  tick={{ fontSize: 12, fill: "#627B87" }}
                  axisLine={{ stroke: "#E5E7EB" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #E5E7EB",
                    borderRadius: "8px",
                  }}
                  formatter={(value) => [`${value}%`, "SpO2"]}
                  labelFormatter={() => ""}
                />
                <ReferenceArea y1={MIN_SAFE_SPO2} y2={MAX_SAFE_SPO2} fill="#10B981" fillOpacity={0.05} label="Safe Range" />
                <Line
                  type="monotone"
                  dataKey="spo2"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ fill: "#3B82F6", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Recent Readings Table */}
          <Card className="p-6 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
            <h2 className="text-[16px] font-semibold text-[#273240] mb-4">Recent Readings</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#E5E7EB]">
                    <th className="text-left py-3 px-4 text-[#627B87] font-medium">Time</th>
                    <th className="text-left py-3 px-4 text-[#627B87] font-medium">SpO2</th>
                    <th className="text-left py-3 px-4 text-[#627B87] font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {[...history].reverse().slice(0, 20).map((entry, index) => (
                    <tr key={index} className="border-b border-[#F3F4F6] hover:bg-[#F9FAFB]">
                      <td className="py-3 px-4 text-[#273240]">{formatDate(entry.recordedAt)}</td>
                      <td className="py-3 px-4 font-semibold text-[#273240]">{entry.value}%</td>
                      <td className="py-3 px-4">
                        <span className={`inline-block px-2 py-1 rounded-full text-[11px] font-semibold ${
                          entry.value >= MIN_SAFE_SPO2 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {entry.value >= MIN_SAFE_SPO2 ? 'Normal' : 'Low'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

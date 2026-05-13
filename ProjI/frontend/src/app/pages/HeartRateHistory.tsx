import { useEffect, useState, useMemo } from "react";
import { ArrowLeft, History, Heart, TrendingUp, TrendingDown, Clock } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  CartesianGrid,
  Area,
  AreaChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Label,
} from "recharts";
import { readingApi, getCurrentUserId } from "../api";

type HeartRateEntry = {
  value: number;
  measured_at: string;
};

type TimeRange = '1min' | '15min' | '1h' | '1D' | '1W';

export default function HeartRateHistory() {
  const [history, setHistory] = useState<HeartRateEntry[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('1h');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;
  const userId = getCurrentUserId();

  const loadHistory = async () => {
    try {
      const data = await readingApi.getHistory('HEART_RATE', userId);
      setHistory(data);
    } catch (err) {
      console.error("Error loading history:", err);
    }
  };

  useEffect(() => {
    loadHistory();
    const interval = setInterval(() => {
      loadHistory();
      setCurrentTime(new Date());
    }, 2000);
    return () => clearInterval(interval);
  }, [userId]);

  const filteredHistory = useMemo(() => {
    const now = currentTime;
    let cutoff = new Date();

    switch (timeRange) {
      case '1min': cutoff = new Date(now.getTime() - 60 * 1000); break;
      case '15min': cutoff = new Date(now.getTime() - 15 * 60 * 1000); break;
      case '1h': cutoff = new Date(now.getTime() - 60 * 60 * 1000); break;
      case '1D': cutoff = new Date(now.getTime() - 24 * 60 * 60 * 1000); break;
      case '1W': cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); break;
    }

    return history
      .filter(entry => {
        const entryDate = new Date(entry.measured_at);
        return entryDate >= cutoff && entryDate <= now;
      })
      .sort((a, b) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());
  }, [history, timeRange, currentTime]);

  const chartData = useMemo(() => {
    const data = filteredHistory.map((entry) => ({
      bpm: entry.value,
      timestamp: new Date(entry.measured_at).getTime(),
      time: new Date(entry.measured_at).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        ...(timeRange === '1min' || timeRange === '15min' ? { second: '2-digit' } : {}),
      }),
    }));
    return data;
  }, [filteredHistory, timeRange]);

  const stats = useMemo(() => {
    if (filteredHistory.length === 0) return { avg: 0, min: 0, max: 0, current: 0 };
    const values = filteredHistory.map(h => h.value);
    return {
      avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
      min: Math.min(...values),
      max: Math.max(...values),
      current: values[values.length - 1]
    };
  }, [filteredHistory]);

  const nowLabel = useMemo(() => {
    return currentTime.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      ...(timeRange === '1min' || timeRange === '15min' ? { second: '2-digit' } : {}),
    });
  }, [currentTime, timeRange]);

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Button variant="ghost" size="icon" asChild className="hover:bg-[#F1F3F5] rounded-full">
              <NavLink to="/dashboard">
                <ArrowLeft className="w-5 h-5 text-[#627B87]" />
              </NavLink>
            </Button>
            <h1 className="text-[36px] font-bold text-[#273240] tracking-tight">Heart Analytics</h1>
          </div>
          <p className="text-[#627B87] text-[16px] ml-12">
            Continuous real-time monitoring and historical trends
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white border border-[#E5E7EB] p-2 rounded-2xl shadow-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg animate-pulse">
            <div className="w-2 h-2 bg-red-600 rounded-full" />
            <span className="text-xs font-bold uppercase tracking-wider">Live</span>
          </div>
          <div className="h-4 w-[1px] bg-[#E5E7EB]" />
          <div className="flex items-center gap-2 text-[#627B87] px-2">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-medium">{currentTime.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6 border border-[#E5E7EB] rounded-2xl bg-white shadow-sm overflow-hidden relative group">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-[#707FDD]/10 rounded-xl text-[#707FDD]">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <span className="text-[12px] font-bold text-[#627B87] uppercase tracking-wider">Current</span>
          </div>
          <p className="text-[32px] font-bold text-[#273240] mb-1">
            {stats.current || "--"} <span className="text-sm font-normal text-[#627B87]">BPM</span>
          </p>
          <div className="h-1 w-full bg-[#F1F3F5] rounded-full mt-4">
            <div className="h-full bg-[#707FDD] rounded-full" style={{ width: `${Math.min((stats.current / 200) * 100, 100)}%` }} />
          </div>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-2xl bg-white shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-500">
              <History className="w-6 h-6" />
            </div>
            <span className="text-[12px] font-bold text-[#627B87] uppercase tracking-wider">Average</span>
          </div>
          <p className="text-[32px] font-bold text-[#273240] mb-1">
            {stats.avg} <span className="text-sm font-normal text-[#627B87]">BPM</span>
          </p>
          <p className="text-xs text-blue-500 font-semibold mt-4">Stable trend</p>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-2xl bg-white shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-green-50 rounded-xl text-green-600">
              <TrendingDown className="w-6 h-6" />
            </div>
            <span className="text-[12px] font-bold text-[#627B87] uppercase tracking-wider">Min</span>
          </div>
          <p className="text-[32px] font-bold text-[#273240] mb-1">
            {stats.min} <span className="text-sm font-normal text-[#627B87]">BPM</span>
          </p>
          <p className="text-xs text-green-600 font-semibold mt-4">Resting state</p>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-2xl bg-white shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-red-50 rounded-xl text-red-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-[12px] font-bold text-[#627B87] uppercase tracking-wider">Max</span>
          </div>
          <p className="text-[32px] font-bold text-[#273240] mb-1">
            {stats.max} <span className="text-sm font-normal text-[#627B87]">BPM</span>
          </p>
          <p className="text-xs text-red-600 font-semibold mt-4">Peak activity</p>
        </Card>
      </div>

      {/* Main Chart Card */}
      <Card className="border border-[#E5E7EB] rounded-3xl bg-white shadow-md overflow-hidden">
        <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F1F3F5]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <h2 className="text-[20px] font-bold text-[#273240]">Heart Rate Trend</h2>
              <p className="text-xs text-[#627B87] font-medium uppercase tracking-widest mt-0.5">Continuous Monitor</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">

            <div className="flex items-center bg-[#F1F3F5] p-1.5 rounded-2xl h-fit">
              {(['1min', '15min', '1h', '1D', '1W'] as TimeRange[]).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                    timeRange === range 
                      ? "bg-white text-[#707FDD] shadow-md scale-[1.02]" 
                      : "text-[#627B87] hover:text-[#273240] hover:bg-white/50"
                  }`}
                >
                  {range.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8">
          <div className="h-[450px] w-full">
            {filteredHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: -20, bottom: 20 }}>
                  <defs>
                    <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#707FDD" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#707FDD" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F3F5" vertical={false} />
                  <XAxis 
                    dataKey="time" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: "#627B87", fontSize: 11, fontWeight: 600 }}
                    minTickGap={40}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: "#627B87", fontSize: 11, fontWeight: 600 }}
                    domain={[30, 'auto']}
                    allowDecimals={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "rgba(255, 255, 255, 0.98)", 
                      borderRadius: "16px", 
                      border: "1px solid #E5E7EB",
                      boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
                      padding: "12px 16px"
                    }}
                    itemStyle={{ fontWeight: '800', color: '#707FDD', fontSize: '14px' }}
                    labelStyle={{ marginBottom: '6px', color: '#627B87', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' }}
                    cursor={{ stroke: '#707FDD', strokeWidth: 2, strokeDasharray: '5 5' }}
                  />
                  <ReferenceArea y1={MIN_SAFE_HR} y2={MAX_SAFE_HR} fill="#DCFCE7" fillOpacity={0.3} strokeOpacity={0} />
                  
                  {/* Now Indicator */}
                  <ReferenceLine 
                    x={chartData.length > 0 ? chartData[chartData.length - 1].time : undefined} 
                    stroke="#FF4D4D" 
                    strokeWidth={2} 
                    strokeDasharray="3 3"
                  >
                    <Label 
                      value="NOW" 
                      position="top" 
                      fill="#FF4D4D" 
                      fontSize={10} 
                      fontWeight={800} 
                      offset={10}
                    />
                  </ReferenceLine>

                  <Area
                    type="monotone"
                    dataKey="bpm"
                    stroke="#707FDD"
                    strokeWidth={4}
                    fillOpacity={1}
                    fill="url(#colorBpm)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-[#F8FAFB] rounded-3xl border-2 border-dashed border-[#E5E7EB]">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <Heart className="w-10 h-10 text-[#E5E7EB]" />
                </div>
                <p className="text-[#627B87] font-semibold text-lg">Waiting for data points...</p>
                <p className="text-[#A0B4BE] text-sm mt-1">Real-time sync in progress</p>
              </div>
            )}
          </div>
          
          <div className="mt-10 flex flex-wrap items-center gap-6 pt-6 border-t border-[#F1F3F5]">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-[#DCFCE7] rounded-md border border-green-100" />
              <p className="text-[13px] text-[#627B87] font-semibold">
                Normal Range <span className="font-normal text-[#A0B4BE]">({MIN_SAFE_HR}-{MAX_SAFE_HR} BPM)</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-[2px] bg-[#707FDD] rounded-full" />
              <p className="text-[13px] text-[#627B87] font-semibold">
                Heart Rate <span className="font-normal text-[#A0B4BE]">(BPM)</span>
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

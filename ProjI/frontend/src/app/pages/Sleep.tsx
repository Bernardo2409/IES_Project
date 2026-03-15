import { Moon, Sun, Clock, TrendingUp } from "lucide-react";
import { Card } from "../components/ui/card";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";

const sleepStages = [
  { id: 1, time: "10:00 PM", stage: "Awake", value: 1 },
  { id: 2, time: "10:30 PM", stage: "Light", value: 2 },
  { id: 3, time: "11:00 PM", stage: "Deep", value: 4 },
  { id: 4, time: "11:30 PM", stage: "Deep", value: 4 },
  { id: 5, time: "12:00 AM", stage: "REM", value: 3 },
  { id: 6, time: "12:30 AM", stage: "Light", value: 2 },
  { id: 7, time: "1:00 AM", stage: "Deep", value: 4 },
  { id: 8, time: "1:30 AM", stage: "REM", value: 3 },
  { id: 9, time: "2:00 AM", stage: "Light", value: 2 },
  { id: 10, time: "2:30 AM", stage: "Deep", value: 4 },
  { id: 11, time: "3:00 AM", stage: "REM", value: 3 },
  { id: 12, time: "3:30 AM", stage: "Light", value: 2 },
  { id: 13, time: "4:00 AM", stage: "Deep", value: 4 },
  { id: 14, time: "4:30 AM", stage: "REM", value: 3 },
  { id: 15, time: "5:00 AM", stage: "Light", value: 2 },
  { id: 16, time: "5:30 AM", stage: "Light", value: 2 },
  { id: 17, time: "6:00 AM", stage: "Awake", value: 1 },
];

const weeklyData = [
  { id: 1, day: "Mon", hours: 7.2, quality: 85 },
  { id: 2, day: "Tue", hours: 6.8, quality: 78 },
  { id: 3, day: "Wed", hours: 8.1, quality: 92 },
  { id: 4, day: "Thu", hours: 7.5, quality: 88 },
  { id: 5, day: "Fri", hours: 6.2, quality: 72 },
  { id: 6, day: "Sat", hours: 8.5, quality: 95 },
  { id: 7, day: "Sun", hours: 8.0, quality: 90 },
];

export default function Sleep() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">Sleep Tracking</h1>
        <p className="text-[#627B87] text-[14px]">Understand your sleep patterns for better rest</p>
      </div>

      {/* Hero Image */}
      <Card className="mb-8 overflow-hidden border border-[#E5E7EB] rounded-xl shadow-sm">
        <div className="relative h-[240px]">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1758273239288-9b60777397c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBzbGVlcGluZyUyMGJlZHxlbnwxfHx8fDE3NzM1OTI3ODd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Sleeping"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-end">
            <div className="p-6">
              <p className="text-white text-[24px] font-bold">Quality Sleep Matters</p>
              <p className="text-white/80 text-[14px]">Track and improve your sleep quality</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Sleep Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-[#FFB347]/10 rounded-lg">
              <Moon className="w-6 h-6 text-[#FFB347]" />
            </div>
          </div>
          <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Last Night</p>
          <p className="text-[28px] font-bold text-[#273240]">8h 15m</p>
          <p className="text-[12px] text-green-500 mt-1">+30min from avg</p>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-[#707FDD]/10 rounded-lg">
              <TrendingUp className="w-6 h-6 text-[#707FDD]" />
            </div>
          </div>
          <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Sleep Quality</p>
          <p className="text-[28px] font-bold text-[#273240]">90%</p>
          <p className="text-[12px] text-green-500 mt-1">Excellent</p>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-[#4ECDC4]/10 rounded-lg">
              <Clock className="w-6 h-6 text-[#4ECDC4]" />
            </div>
          </div>
          <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Deep Sleep</p>
          <p className="text-[28px] font-bold text-[#273240]">2h 45m</p>
          <p className="text-[12px] text-[#627B87] mt-1">33% of total</p>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-[#FF6B6B]/10 rounded-lg">
              <Sun className="w-6 h-6 text-[#FF6B6B]" />
            </div>
          </div>
          <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Wake Up Time</p>
          <p className="text-[28px] font-bold text-[#273240]">6:15 AM</p>
          <p className="text-[12px] text-[#627B87] mt-1">Consistent</p>
        </Card>
      </div>

      {/* Sleep Stages Chart */}
      <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm mb-8">
        <h3 className="text-[18px] font-semibold text-[#273240] mb-4">Last Night's Sleep Stages</h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={sleepStages}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis 
              dataKey="time" 
              tick={{ fill: '#627B87', fontSize: 11 }} 
              interval={3}
            />
            <YAxis 
              tick={{ fill: '#627B87', fontSize: 12 }}
              ticks={[1, 2, 3, 4]}
              tickFormatter={(value) => {
                const stages = ['', 'Awake', 'Light', 'REM', 'Deep'];
                return stages[value];
              }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E5E7EB', 
                borderRadius: '8px' 
              }}
              formatter={(value: any) => {
                const stages = ['', 'Awake', 'Light', 'REM', 'Deep'];
                return stages[value];
              }}
            />
            <Area 
              type="stepAfter" 
              dataKey="value" 
              stroke="#FFB347" 
              fill="#FFB347" 
              fillOpacity={0.3} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      {/* Weekly Sleep Chart */}
      <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
        <h3 className="text-[18px] font-semibold text-[#273240] mb-4">Weekly Sleep Duration</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="day" tick={{ fill: '#627B87', fontSize: 12 }} />
            <YAxis tick={{ fill: '#627B87', fontSize: 12 }} domain={[0, 10]} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E5E7EB', 
                borderRadius: '8px' 
              }} 
            />
            <Bar dataKey="hours" fill="#707FDD" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Sleep Tips */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#707FDD]/10 to-transparent">
          <h4 className="text-[16px] font-semibold text-[#273240] mb-2">Consistent Schedule</h4>
          <p className="text-[14px] text-[#627B87]">Try to go to bed and wake up at the same time every day, even on weekends.</p>
        </Card>
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#4ECDC4]/10 to-transparent">
          <h4 className="text-[16px] font-semibold text-[#273240] mb-2">Optimal Temperature</h4>
          <p className="text-[14px] text-[#627B87]">Keep your bedroom cool, between 60-67°F (15-19°C) for better sleep quality.</p>
        </Card>
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#FFB347]/10 to-transparent">
          <h4 className="text-[16px] font-semibold text-[#273240] mb-2">Screen Time</h4>
          <p className="text-[14px] text-[#627B87]">Avoid screens at least 1 hour before bedtime to improve sleep onset.</p>
        </Card>
      </div>
    </div>
  );
}
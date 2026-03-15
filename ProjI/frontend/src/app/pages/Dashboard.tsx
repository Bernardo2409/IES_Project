import { Card } from "../components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingDown } from "lucide-react";

const sweatData = [
  { id: 1, day: "01", last6days: 2100, lastWeek: 2300 },
  { id: 2, day: "02", last6days: 2000, lastWeek: 2450 },
  { id: 3, day: "03", last6days: 1950, lastWeek: 2200 },
  { id: 4, day: "04", last6days: 2400, lastWeek: 2100 },
  { id: 5, day: "05", last6days: 2350, lastWeek: 2000 },
  { id: 6, day: "06", last6days: 2568, lastWeek: 2600 },
];

const foodItems = [
  { id: 1, name: "Fresh Salad Bowl", price: "IDR 45,000", emoji: "🥗" },
  { id: 2, name: "Chicken Noodles", price: "IDR 75,000", emoji: "🍜" },
  { id: 3, name: "Smoothie Fruits", price: "IDR 45,000", emoji: "🥤" },
  { id: 4, name: "Hot Chicken Wings", price: "IDR 45,000", emoji: "🍗" },
];

export default function Dashboard() {
  return (
    <div className="p-8 bg-white">
      <div className="mb-6">
        <h1 className="text-[24px] font-semibold text-[#273240]">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] gap-4">
        {/* Left Column - Small Cards */}
        <div className="flex flex-col gap-4">
          {/* Steps Card */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[180px]">
            <p className="text-[14px] font-medium text-[#273240]">Steps</p>
          </Card>

          {/* Distance Card */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[180px]">
            <p className="text-[14px] font-medium text-[#273240]">Distance</p>
          </Card>

          {/* Status Card with Bubble Chart */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[280px]">
            <p className="text-[14px] font-medium text-[#273240] mb-2">Status</p>
            <p className="text-[11px] text-[#627B87] mb-6">Lorem ipsum dolor sit amet, consectetur</p>
            
            <div className="relative h-[180px] flex items-center justify-center">
              {/* Bubble Chart - Manual SVG positioning */}
              <div className="relative w-full h-full flex items-center justify-center">
                {/* Hygiene - Purple */}
                <div className="absolute left-[20%] top-[25%] w-[90px] h-[90px] bg-[#8B7FDD] rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-white text-[20px] font-semibold">85%</div>
                    <div className="text-white text-[10px]">Hygiene</div>
                  </div>
                </div>

                {/* Food Taste - Orange */}
                <div className="absolute right-[10%] top-[15%] w-[120px] h-[120px] bg-[#FF9D5C] rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-white text-[24px] font-semibold">85%</div>
                    <div className="text-white text-[11px]">Food Taste</div>
                  </div>
                </div>

                {/* Packaging - Cyan */}
                <div className="absolute left-[15%] bottom-[10%] w-[85px] h-[85px] bg-[#4ECDC4] rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-white text-[19px] font-semibold">92%</div>
                    <div className="text-white text-[10px]">Packaging</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Middle Column */}
        <div className="flex flex-col gap-4">
          {/* Heart Rate Card */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[280px]">
            <p className="text-[14px] font-medium text-[#273240]">Heart Rate</p>
          </Card>

          {/* SpO2 Card with Food List */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[280px]">
            <p className="text-[14px] font-medium text-[#273240] mb-2">SpO2</p>
            <p className="text-[11px] text-[#627B87] mb-6">Adipiscing elit, sed do eiusmod tempor</p>
            
            <div className="space-y-3">
              {foodItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#F1F2F7] rounded-full flex items-center justify-center text-[16px]">
                      {item.emoji}
                    </div>
                    <span className="text-[12px] text-[#273240]">{item.name}</span>
                  </div>
                  <span className="text-[11px] text-[#627B87]">{item.price}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-4">
          {/* Sleep Card */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[180px]">
            <p className="text-[14px] font-medium text-[#273240]">Sleep</p>
          </Card>

          {/* Sweat Card with Line Chart */}
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[380px] relative">
            <div className="flex items-start justify-between mb-4">
              <p className="text-[14px] font-medium text-[#273240]">Sweat</p>
              <button className="text-[11px] text-[#707FDD] hover:underline">View Report</button>
            </div>
            
            <div className="mb-6">
              <div className="text-[36px] font-bold text-[#273240]">2,568</div>
              <div className="flex items-center gap-1 mt-1">
                <TrendingDown className="w-3 h-3 text-[#FF6B6B]" />
                <span className="text-[11px] text-[#FF6B6B]">2.1% vs last week</span>
              </div>
              <p className="text-[10px] text-[#627B87] mt-2">Sales from 1-6 Dec, 2020</p>
            </div>

            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={sweatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  tick={{ fill: '#627B87', fontSize: 10 }} 
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis hide />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    fontSize: '11px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="last6days" 
                  stroke="#707FDD" 
                  strokeWidth={2} 
                  dot={{ fill: '#707FDD', r: 3 }} 
                  name="Last 6 days"
                />
                <Line 
                  type="monotone" 
                  dataKey="lastWeek" 
                  stroke="#D1D5DB" 
                  strokeWidth={2} 
                  dot={{ fill: '#D1D5DB', r: 3 }} 
                  name="Last Week"
                />
              </LineChart>
            </ResponsiveContainer>

            <div className="flex items-center justify-center gap-4 mt-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#707FDD] rounded-full"></div>
                <span className="text-[10px] text-[#627B87]">Last 6 days</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#D1D5DB] rounded-full"></div>
                <span className="text-[10px] text-[#627B87]">Last Week</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

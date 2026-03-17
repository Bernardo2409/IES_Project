import { useState } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingDown, RefreshCw, Heart, AlertTriangle } from "lucide-react";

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
  // Estado para a frequência cardíaca com persistência no localStorage
  const [heartRate, setHeartRate] = useState<number>(() => {
    const saved = localStorage.getItem("lastHeartRate");
    return saved ? parseInt(saved) : 0;
  });

  // Limites de segurança estabelecidos
  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;

  // Verifica se o valor atual está fora do intervalo de segurança
  const isUnsafe = heartRate > 0 && (heartRate < MIN_SAFE_HR || heartRate > MAX_SAFE_HR);

  const readHeartRate = () => {
    // Simulação que pode gerar valores críticos (entre 40 e 140 BPM)
    const newValue = Math.floor(Math.random() * (140 - 40 + 1)) + 40;
    setHeartRate(newValue);
    localStorage.setItem("lastHeartRate", newValue.toString());
  };

  return (
    <div className="p-8 bg-white">
      <div className="mb-6">
        <h1 className="text-[24px] font-semibold text-[#273240]">Dashboard</h1>
      </div>

      {/* Alerta Crítico Superior */}
      {isUnsafe && (
        <Alert variant="destructive" className="mb-6 border-red-600 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800 font-bold">Emergency Alert</AlertTitle>
          <AlertDescription className="text-red-700">
            Your heart rate is out of the safe range ({MIN_SAFE_HR}-{MAX_SAFE_HR} BPM), your emergency contact has been notified.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] gap-4">
        {/* Coluna da Esquerda */}
        <div className="flex flex-col gap-4">
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[180px]">
            <p className="text-[14px] font-medium text-[#273240]">Steps</p>
          </Card>

          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[180px]">
            <p className="text-[14px] font-medium text-[#273240]">Distance</p>
          </Card>

          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[280px]">
            <p className="text-[14px] font-medium text-[#273240] mb-2">Status</p>
            <div className="relative h-[180px] flex items-center justify-center">
              <div className="relative w-full h-full flex items-center justify-center">
                <div className="absolute left-[20%] top-[25%] w-[90px] h-[90px] bg-[#8B7FDD] rounded-full flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-[20px] font-semibold">85%</div>
                    <div className="text-[10px]">Hygiene</div>
                  </div>
                </div>
                <div className="absolute right-[10%] top-[15%] w-[120px] h-[120px] bg-[#FF9D5C] rounded-full flex items-center justify-center text-white text-center">
                  <div>
                    <div className="text-[24px] font-semibold">85%</div>
                    <div className="text-[11px]">Food Taste</div>
                  </div>
                </div>
                <div className="absolute left-[15%] bottom-[10%] w-[85px] h-[85px] bg-[#4ECDC4] rounded-full flex items-center justify-center text-white text-center">
                  <div>
                    <div className="text-[19px] font-semibold">92%</div>
                    <div className="text-[10px]">Packaging</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Coluna do Meio */}
        <div className="flex flex-col gap-4">
          {/* Card de Heart Rate com Estilos Condicionais de Erro */}
          <Card className={`p-5 border rounded-lg shadow-sm h-[280px] flex flex-col justify-between transition-colors ${isUnsafe ? 'border-red-500 bg-red-50/30' : 'border-[#E5E7EB] bg-white'}`}>
            <div>
              <p className="text-[14px] font-medium text-[#273240]">Heart Rate</p>
              <p className="text-[11px] text-[#627B87]">Safe Interval: {MIN_SAFE_HR}-{MAX_SAFE_HR} BPM</p>
            </div>

            <div className="flex flex-col items-center justify-center flex-1">
              <Heart className={`w-10 h-10 mb-2 ${heartRate > 0 ? (isUnsafe ? 'text-red-600 animate-bounce' : 'text-[#FF6B6B] animate-pulse') : 'text-[#E5E7EB]'}`} />
              <div className="flex items-baseline gap-1">
                <span className={`text-[48px] font-bold ${isUnsafe ? 'text-red-600' : 'text-[#273240]'}`}>
                  {heartRate > 0 ? heartRate : "--"}
                </span>
                <span className="text-[16px] text-[#627B87]">BPM</span>
              </div>
              {isUnsafe && <p className="text-[10px] text-red-600 font-bold uppercase tracking-tighter">Critical Value</p>}
            </div>

            <Button 
              onClick={readHeartRate} 
              variant={isUnsafe ? "destructive" : "default"}
              className={`w-full flex gap-2 ${!isUnsafe ? 'bg-[#707FDD] hover:bg-[#5a67ba]' : ''}`}
            >
              <RefreshCw className="w-4 h-4" />
              Check Heart Rate
            </Button>
          </Card>

          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[280px]">
            <p className="text-[14px] font-medium text-[#273240] mb-2">SpO2</p>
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

        {/* Coluna da Direita */}
        <div className="flex flex-col gap-4">
          <Card className="p-5 border border-[#E5E7EB] rounded-lg bg-white shadow-sm h-[180px]">
            <p className="text-[14px] font-medium text-[#273240]">Sleep</p>
          </Card>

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
            </div>

            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={sweatData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: '#627B87', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip />
                <Line type="monotone" dataKey="last6days" stroke="#707FDD" strokeWidth={2} dot={{ fill: '#707FDD', r: 3 }} />
                <Line type="monotone" dataKey="lastWeek" stroke="#D1D5DB" strokeWidth={2} dot={{ fill: '#D1D5DB', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>
    </div>
  );
}
import { useState } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";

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

  const addHeartRateToHistory = (value: number) => {
    try {
      const rawHistory = localStorage.getItem("heartRateHistory");
      const history = rawHistory ? (JSON.parse(rawHistory) as { value: number; recordedAt: string }[]) : [];
      const nextHistory = [
        { value, recordedAt: new Date().toISOString() },
        ...history,
      ].slice(0, 200);
      localStorage.setItem("heartRateHistory", JSON.stringify(nextHistory));
    } catch {
      // ignore malformed history
      localStorage.setItem(
        "heartRateHistory",
        JSON.stringify([{ value, recordedAt: new Date().toISOString() }]),
      );
    }
  };

  const readHeartRate = () => {
    // Simulação que pode gerar valores críticos (entre 40 e 140 BPM)
    const newValue = Math.floor(Math.random() * (140 - 40 + 1)) + 40;
    setHeartRate(newValue);
    localStorage.setItem("lastHeartRate", newValue.toString());
    addHeartRateToHistory(newValue);
  };

  return (
    <div className="p-8 bg-white">
      <DashboardHeader />

      {isUnsafe && <HeartRateEmergencyAlert minSafe={MIN_SAFE_HR} maxSafe={MAX_SAFE_HR} />}

      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] gap-4">
        <DashboardLeftColumn />
        <DashboardMiddleColumn
          heartRate={heartRate}
          minSafe={MIN_SAFE_HR}
          maxSafe={MAX_SAFE_HR}
          onReadHeartRate={readHeartRate}
        />
        <DashboardRightColumn />
      </div>
    </div>
  );
}
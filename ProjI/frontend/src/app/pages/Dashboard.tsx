import { useState, useEffect } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";
import { readingApi } from "../api";
import { Activity } from "lucide-react";

export default function Dashboard() {
  const [heartRate, setHeartRate] = useState<number>(0);
  const [steps, setSteps] = useState<number>(0);
  const [spo2Metrics, setSpo2Metrics] = useState<any[]>([]);

  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;
  const isUnsafe = heartRate > 0 && (heartRate < MIN_SAFE_HR || heartRate > MAX_SAFE_HR);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const hrData = await readingApi.getHistory('HEART_RATE');
        if (hrData && hrData.length > 0) setHeartRate(hrData[0].value);

        const stepsData = await readingApi.getHistory('STEPS');
        if (stepsData && stepsData.length > 0) setSteps(stepsData[0].value);

        const spo2Data = await readingApi.getHistory('SPO2');
        if (spo2Data && spo2Data.length > 0) {
          const latest = spo2Data[0].value;
          const avg = (spo2Data.reduce((acc: number, curr: any) => acc + curr.value, 0) / spo2Data.length).toFixed(1);
          
          setSpo2Metrics([
            { id: 1, label: "Current", value: `${latest}%`, icon: Activity },
            { id: 2, label: "Average", value: `${avg}%`, icon: Activity },
          ]);
        }
      } catch (error) {
        console.error("Erro ao carregar dados do backend unificado:", error);
      }
    }

    loadInitialData();
  }, []);

  const handleReadHeartRate = async () => {
    const newValue = Math.floor(Math.random() * (140 - 40 + 1)) + 40;
    
    setHeartRate(newValue);

    try {
      await readingApi.postReading(newValue, 'HEART_RATE');
    } catch (error) {
      console.error("Erro ao persistir leitura:", error);
    }
  };

  return (
    <div className="p-8 bg-white">
      <DashboardHeader />
      
      {isUnsafe && (
        <HeartRateEmergencyAlert minSafe={MIN_SAFE_HR} maxSafe={MAX_SAFE_HR} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] gap-4">
        <DashboardLeftColumn steps={steps} />

        <DashboardMiddleColumn
          heartRate={heartRate}
          minSafe={MIN_SAFE_HR}
          maxSafe={MAX_SAFE_HR}
          onReadHeartRate={handleReadHeartRate}
          spo2Metrics={spo2Metrics}
        />

        <DashboardRightColumn />
      </div>
    </div>
  );
}
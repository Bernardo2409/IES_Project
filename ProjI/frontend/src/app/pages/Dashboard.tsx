import { useState, useEffect } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";
import { readingApi, getCurrentUserId } from "../api";

export default function Dashboard() {
  const [heartRate, setHeartRate] = useState<number>(0);
  const [steps, setSteps] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [sleepData, setSleepData] = useState<any>(null);
  const [sweatData, setSweatData] = useState<any[]>([]);
  const [spo2Metrics, setSpo2Metrics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const userId = getCurrentUserId();

  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;
  const isUnsafe = heartRate > 0 && (heartRate < MIN_SAFE_HR || heartRate > MAX_SAFE_HR);

  async function loadDashboardData(showLoading = false) {
    if (showLoading) setIsLoading(true);
    try {
      // 1. Heart Rate
      const hrData = await readingApi.getHistory('HEART_RATE', userId);

      if (hrData && hrData.length > 0) {
        setHeartRate(hrData[0].value);
      } else {
        setHeartRate(0);
      }

      // 2. Steps
      const stepsData = await readingApi.getHistory('STEPS', userId);

      if (stepsData && stepsData.length > 0) {
        setSteps(stepsData[0].value);
      } else {
        setSteps(0);
      }

      // 3. Distance
      const distanceData = await readingApi.getHistory('DISTANCE', userId);

      if (distanceData && distanceData.length > 0) {
        setDistance(distanceData[0].value);
      } else {
        setDistance(0);
      }

      // 4. SpO2
      const spo2Data = await readingApi.getHistory('SPO2', userId);

      if (spo2Data && spo2Data.length > 0) {
        const latest = spo2Data[0].value;
        const avg = (spo2Data.reduce((acc: number, curr: any) => acc + curr.value, 0) / spo2Data.length).toFixed(1);
        setSpo2Metrics([
          { id: 1, label: "Current", value: `${latest}%` },
          { id: 2, label: "Average", value: `${avg}%` },
        ]);
      } else {
        setSpo2Metrics([]);
      }

      // 5. Sleep (Last Night)
      const sleepHistory = await readingApi.getHistory('SLEEP', userId);

      if (sleepHistory && sleepHistory.length > 0) {
        setSleepData({
          totalHours: sleepHistory[0].value,
          quality: 85,
          deepPercent: 25,
          spo2Avg: 96,
        });
      } else {
        setSleepData(null);
      }

      // 6. Sweat (For the chart)
      const sweatHistory = await readingApi.getHistory('SWEAT', userId);

      if (sweatHistory && sweatHistory.length > 0) {
        const mappedSweat = sweatHistory.slice(0, 7).map((s: any) => ({
          day: new Date(s.measured_at).toLocaleDateString('en-GB', { weekday: 'short' }),
          currentWeekMl: s.value,
          lastWeekMl: s.value * 0.9
        })).reverse();
        setSweatData(mappedSweat);
      } else {
        setSweatData([]);
      }

    } catch (error) {
      console.error("Error loading Dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData(true);
    
    const interval = setInterval(() => {
      loadDashboardData(false);
    }, 2000);

    return () => clearInterval(interval);
  }, [userId]);

  const handleReadHeartRate = async () => {
    const newValue = Math.floor(Math.random() * (140 - 40 + 1)) + 40;
    setHeartRate(newValue);
    try {
      await readingApi.postReading(newValue, 'HEART_RATE');
      loadDashboardData(false);
    } catch (error) {
      console.error("Error persisting reading:", error);
    }
  };

  return (
    <div className="p-8 bg-white">
      <div className="flex justify-between items-center mb-4">
        <DashboardHeader />
      </div>
      
      {isUnsafe && (
        <HeartRateEmergencyAlert 
          minSafe={MIN_SAFE_HR} 
          maxSafe={MAX_SAFE_HR} 
          currentValue={heartRate}
        />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-[#627B87] animate-pulse">Updating data for user {userId}...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_1fr] gap-4">
          <DashboardLeftColumn 
            steps={steps} 
            distance={distance} 
          />

          <DashboardMiddleColumn
            heartRate={heartRate}
            minSafe={MIN_SAFE_HR}
            maxSafe={MAX_SAFE_HR}
            onReadHeartRate={handleReadHeartRate}
            spo2Metrics={spo2Metrics}
          />

          <DashboardRightColumn 
            sleep={sleepData} 
            sweatHistory={sweatData} 
          />
        </div>
      )}
    </div>
  );
}


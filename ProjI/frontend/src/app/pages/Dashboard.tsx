import { useState, useEffect } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";
import { readingApi, getCurrentUserId } from "../api";
import { motion } from "motion/react";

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

  return (
    <div className="min-h-screen p-8 bg-[#F8FAFB] relative overflow-hidden">
      {/* Subtle Background Waves */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.05]">
        <svg className="w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <motion.path
            d="M0,1000 L0,800 Q250,700 500,800 T1000,800 L1000,1000 Z"
            fill="#4CAF82"
            animate={{
              d: [
                "M0,1000 L0,800 Q250,700 500,800 T1000,800 L1000,1000 Z",
                "M0,1000 L0,800 Q250,900 500,800 T1000,800 L1000,1000 Z",
                "M0,1000 L0,800 Q250,700 500,800 T1000,800 L1000,1000 Z"
              ]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <DashboardHeader />
        </motion.div>
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <div className="w-12 h-12 border-4 border-[#4CAF82]/20 border-t-[#4CAF82] rounded-full animate-spin mb-4" />
            <p className="text-[#627B87] font-medium">Syncing your health data...</p>
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-[240px_1fr_1fr] gap-8"
          >
            <DashboardLeftColumn 
              steps={steps} 
              distance={distance} 
            />

            <DashboardMiddleColumn
              heartRate={heartRate}
              minSafe={MIN_SAFE_HR}
              maxSafe={MAX_SAFE_HR}
              spo2Metrics={spo2Metrics}
            />

            <DashboardRightColumn 
              sleep={sleepData} 
              sweatHistory={sweatData} 
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}


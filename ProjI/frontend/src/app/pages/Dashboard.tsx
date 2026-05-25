import { useState, useEffect } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { readingApi, getCurrentUserId, sleepApi, userApi } from "../api";
import { motion } from "motion/react";
import Spinner from "../components/ui/Spinner";
import ErrorBanner from "../components/ui/ErrorBanner";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Recovery score (0-100) = min((totalHours/8)*40,40) + min((deepHours/1.5)*30,30) + min((remHours/1.5)*30,30)
const calculateRecoveryScore = (totalHours: number, deepHours: number, remHours: number) => {
  const baseHours = Math.min((totalHours / 8) * 40, 40);
  const physicalRepair = Math.min((deepHours / 1.5) * 30, 30);
  const mentalRepair = Math.min((remHours / 1.5) * 30, 30);

  return Math.round(clamp(baseHours + physicalRepair + mentalRepair, 0, 100));
};

const LISBON_TIME_ZONE = "Europe/Lisbon";

const formatLisbonDayKey = (value: Date) =>
  value.toLocaleDateString("en-CA", { timeZone: LISBON_TIME_ZONE });

const formatLisbonDayLabel = (value: Date) =>
  value.toLocaleDateString("en-GB", {
    timeZone: LISBON_TIME_ZONE,
    weekday: "short",
    day: "2-digit",
    month: "short",
  });

export default function Dashboard() {
  const [heartRate, setHeartRate] = useState<number>(0);
  const [steps, setSteps] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [sleepData, setSleepData] = useState<any>(null);
  const [sweatData, setSweatData] = useState<any[]>([]);
  const [spo2Metrics, setSpo2Metrics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  const userId = getCurrentUserId();

  const MIN_SAFE_HR = userProfile?.heart_rate_min ?? 50;
  const MAX_SAFE_HR = userProfile?.heart_rate_max ?? 120;

  async function loadDashboardData(showLoading = false) {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      // 1. Heart Rate
      const hrData = await readingApi.getHistory('HEART_RATE', userId);
      
      // If we are currently in an emergency override (set via event), don't let background polling overwrite it immediately
      if (hrData && hrData.length > 0) {
        setHeartRate(prev => {
          // If previous value was unsafe and we just got a new one, we might want to keep the unsafe one for a bit 
          // to ensure the 3-consecutive-count works. But for now, just update if not null.
          return hrData[0].value;
        });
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
      const sleepHistory = await sleepApi.getSleepByUserId(userId, 1);

      if (sleepHistory && sleepHistory.length > 0) {
        const latestSleep = sleepHistory[0];
        const durationMinutes = Number(latestSleep.duration_minutes ?? 0);
        const deepMinutes = Number(latestSleep.deep_minutes ?? 0);
        const totalHours = durationMinutes > 0 ? Math.round((durationMinutes / 60) * 10) / 10 : 0;
        const deepHours = deepMinutes > 0 ? Math.round((deepMinutes / 60) * 10) / 10 : 0;
        const remHours = Number(latestSleep.rem_minutes ?? 0) > 0
          ? Math.round((Number(latestSleep.rem_minutes) / 60) * 10) / 10
          : 0;
        const quality = calculateRecoveryScore(totalHours, deepHours, remHours);
        const deepPercent = durationMinutes > 0 ? Math.round((deepMinutes / durationMinutes) * 100) : 0;
        const spo2AvgValue = Math.max(90, Math.min(99, 92 + Math.round(quality / 10)));

        setSleepData({
          totalHours,
          quality,
          deepPercent,
          spo2Avg: spo2AvgValue,
        });
      } else {
        setSleepData(null);
      }

      // 6. Sweat (For the chart)
      const sweatHistory = await readingApi.getHistory('SWEAT', userId, 1000);

      if (sweatHistory && sweatHistory.length > 0) {
        const totalsByDay: Record<string, number> = {};
        sweatHistory.forEach((reading: any) => {
          if (!reading?.measured_at) return;
          const dayKey = reading.measured_at.split('T')[0];
          totalsByDay[dayKey] = (totalsByDay[dayKey] || 0) + (Number(reading.value) || 0);
        });

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const groupedData = Array.from({ length: 7 }, (_, index) => {
          const dayDate = new Date(today);
          dayDate.setDate(today.getDate() - (6 - index));
          const dayKey = formatLisbonDayKey(dayDate);

          return {
            day: formatLisbonDayLabel(dayDate),
            date: dayKey,
            currentWeekMl: Math.round(totalsByDay[dayKey] ?? 0),
          };
        });
        
        setSweatData(groupedData);
      } else {
        setSweatData([]);
      }

    } catch (error) {
      console.error("Error loading Dashboard data:", error);
      setError((error as Error).message || "Failed to load dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (!userId) return;

    userApi.getUserById(userId)
      .then((profile) => {
        if (profile) setUserProfile(profile);
      })
      .catch((error) => {
        console.error("Failed to load dashboard user profile:", error);
      });

    loadDashboardData(true);
    
    const interval = setInterval(() => {
      loadDashboardData(false);
    }, 2000);

    return () => clearInterval(interval);
  }, [userId]);

  // Listen for optimistic reading events and refresh dashboard display
  useEffect(() => {
    const onReadingAdded = (e: Event) => {
      try {
        const ce = e as CustomEvent;
        const detail = ce?.detail;
        if (detail?.type === 'HEART_RATE' && typeof detail.value === 'number') {
          setHeartRate(detail.value);
        }
      } catch (err) {
      }
      loadDashboardData(false);
    };

    window.addEventListener('readingAdded', onReadingAdded as EventListener);
    return () => window.removeEventListener('readingAdded', onReadingAdded as EventListener);
  }, [userId]);

  return (
    <div className="p-8">
      <div className="max-w-[1600px] mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <DashboardHeader />
        </motion.div>
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Spinner message="Syncing your health data..." />
          </div>
        ) : error ? (
          <div className="mb-6">
            <ErrorBanner message={error} onRetry={() => loadDashboardData(true)} />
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


























































































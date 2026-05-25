import { useState, useEffect } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";
import { readingApi, getCurrentUserId, sleepApi, emergencyContactApi } from "../api";
import { motion, AnimatePresence } from "motion/react";
import Spinner from "../components/ui/Spinner";
import ErrorBanner from "../components/ui/ErrorBanner";
import { AlertTriangle, X } from "lucide-react";
import { Link } from "react-router-dom";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// Recovery score (0-100) = min((totalHours/8)*40,40) + min((deepHours/1.5)*30,30) + min((remHours/1.5)*30,30)
const calculateRecoveryScore = (totalHours: number, deepHours: number, remHours: number) => {
  const baseHours = Math.min((totalHours / 8) * 40, 40);
  const physicalRepair = Math.min((deepHours / 1.5) * 30, 30);
  const mentalRepair = Math.min((remHours / 1.5) * 30, 30);

  return Math.round(clamp(baseHours + physicalRepair + mentalRepair, 0, 100));
};

export default function Dashboard() {
  const [heartRate, setHeartRate] = useState<number>(0);
  const [steps, setSteps] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [sleepData, setSleepData] = useState<any>(null);
  const [sweatData, setSweatData] = useState<any[]>([]);
  const [spo2Metrics, setSpo2Metrics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasEmergencyContact, setHasEmergencyContact] = useState<boolean | null>(null);
  const [dismissedWarning, setDismissedWarning] = useState<boolean>(() => {
    return localStorage.getItem('dismissedEmergencyWarning') === 'true';
  });

  const userId = getCurrentUserId();

  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;
  const isUnsafe = heartRate > 0 && (heartRate < MIN_SAFE_HR || heartRate > MAX_SAFE_HR);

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
      const sweatHistory = await readingApi.getHistory('SWEAT', userId);

      if (sweatHistory && sweatHistory.length > 0) {
        // Group by day for the chart
        const dailyTotals: Record<string, number> = {};
        sweatHistory.forEach((s: any) => {
          const day = s.measured_at.split('T')[0];
          dailyTotals[day] = (dailyTotals[day] || 0) + (s.value || 0);
        });
        
        const sortedDays = Object.keys(dailyTotals).sort();
        const groupedData = sortedDays.map(day => ({
          day: new Date(day).toLocaleDateString('en-US', { weekday: 'short' }),
          currentWeekMl: Math.round(dailyTotals[day]),
        }));
        
        setSweatData(groupedData);
      } else {
        setSweatData([]);
      }

      // 7. Emergency Contacts Check
      const contacts = await emergencyContactApi.getContactsByUserId(userId);
      setHasEmergencyContact(contacts && contacts.length > 0);

    } catch (error) {
      console.error("Error loading Dashboard data:", error);
      setError((error as Error).message || "Failed to load dashboard data.");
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

        <AnimatePresence>
          {hasEmergencyContact === false && !dismissedWarning && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 32 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-[#FEF9C3] border border-[#FEF08A] rounded-2xl p-4 flex items-start sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="p-2 bg-[#FEF08A] rounded-full text-[#A16207] shrink-0 mt-1 sm:mt-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-[#854D0E] font-semibold">Missing Emergency Contact</h3>
                    <p className="text-[#A16207] text-sm mt-0.5">
                      For your safety, EvoBlast can automatically notify someone if your heart rate goes critically out of bounds. 
                      <Link to="/dashboard/profile" className="font-bold underline ml-1 hover:text-[#854D0E] transition-colors">
                        Add one now in your profile
                      </Link>.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setDismissedWarning(true);
                    localStorage.setItem('dismissedEmergencyWarning', 'true');
                  }}
                  className="p-1.5 text-[#A16207] hover:bg-[#FEF08A] rounded-lg transition-colors shrink-0"
                  aria-label="Dismiss warning"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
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


import { useState, useEffect, useRef } from "react";
import { DashboardHeader } from "../components/dashboard/DashboardHeader";
import { DashboardLeftColumn } from "../components/dashboard/DashboardLeftColumn";
import { DashboardMiddleColumn } from "../components/dashboard/DashboardMiddleColumn";
import { DashboardRightColumn } from "../components/dashboard/DashboardRightColumn";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";
import { readingApi, getCurrentUserId } from "../api";
import { Activity } from "lucide-react";

export default function Dashboard() {
  const [heartRate, setHeartRate] = useState<number>(0);
  const [steps, setSteps] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  const [sleepData, setSleepData] = useState<any>(null);
  const [sweatData, setSweatData] = useState<any[]>([]);
  const [spo2Metrics, setSpo2Metrics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const loadRequestId = useRef(0);

  const userId = getCurrentUserId();

  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;
  const isUnsafe = heartRate > 0 && (heartRate < MIN_SAFE_HR || heartRate > MAX_SAFE_HR);

  async function loadDashboardData(showLoading = false) {
    const requestId = ++loadRequestId.current;

    if (showLoading) setIsLoading(true);
    try {
      // 1. Heart Rate
      const hrData = await readingApi.getHistory('HEART_RATE', userId);
      if (requestId !== loadRequestId.current) return;

      if (hrData && hrData.length > 0) {
        setHeartRate(hrData[0].value);
      } else {
        setHeartRate(0);
      }

      // 2. Steps
      const stepsData = await readingApi.getHistory('STEPS', userId);
      if (requestId !== loadRequestId.current) return;

      if (stepsData && stepsData.length > 0) {
        setSteps(stepsData[0].value);
      } else {
        setSteps(0);
      }

      // 3. Distance
      const distanceData = await readingApi.getHistory('DISTANCE', userId);
      if (requestId !== loadRequestId.current) return;

      if (distanceData && distanceData.length > 0) {
        setDistance(distanceData[0].value);
      } else {
        setDistance(0);
      }

      // 4. SpO2
      const spo2Data = await readingApi.getHistory('SPO2', userId);
      if (requestId !== loadRequestId.current) return;

      if (spo2Data && spo2Data.length > 0) {
        const latest = spo2Data[0].value;
        const avg = (spo2Data.reduce((acc: number, curr: any) => acc + curr.value, 0) / spo2Data.length).toFixed(1);
        setSpo2Metrics([
          { id: 1, label: "Current", value: `${latest}%`, icon: Activity },
          { id: 2, label: "Average", value: `${avg}%`, icon: Activity },
        ]);
      } else {
        setSpo2Metrics([]);
      }

      // 5. Sleep (Get latest sleep entry)
      const sleepHistory = await readingApi.getHistory('SLEEP', userId);
      if (requestId !== loadRequestId.current) return;

      if (sleepHistory && sleepHistory.length > 0) {
        setSleepData({
          totalHours: sleepHistory[0].value,
          quality: 85, // Mock for now until we have more metrics
          deepPercent: 25,
          spo2Avg: 96,
        });
      } else {
        setSleepData(null);
      }

      // 6. Sweat (For the chart)
      const sweatHistory = await readingApi.getHistory('SWEAT', userId);
      if (requestId !== loadRequestId.current) return;

      if (sweatHistory && sweatHistory.length > 0) {
        // Map last 7 days or available data
        const mappedSweat = sweatHistory.slice(0, 7).map((s: any, idx: number) => ({
          day: new Date(s.measured_at).toLocaleDateString('en-GB', { weekday: 'short' }),
          currentWeekMl: s.value,
          lastWeekMl: s.value * 0.9 // Mock from previous week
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
    
    // Set up polling to refresh data every 2 seconds
    const interval = setInterval(() => {
      loadDashboardData(false);
    }, 2000);

    return () => clearInterval(interval);
  }, [userId]); // Reloads if user changes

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

  const handleTestEmergency = async () => {
    console.log("Starting Emergency Test: Sending 3 unsafe readings...");
    const unsafeValues = [145, 150, 155]; // Values well above MAX_SAFE_HR (120)
    
    for (const val of unsafeValues) {
      setHeartRate(val);
      try {
        await readingApi.postReading(val, 'HEART_RATE');
        console.log(`Test reading sent: ${val} BPM`);
        // Small delay to let the component process each reading
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error("Error in test reading:", error);
      }
    }
    loadDashboardData(false);
  };

  return (
    <div className="p-8 bg-white">
      <div className="flex justify-between items-center mb-4">
        <DashboardHeader />
        <button 
          onClick={handleTestEmergency}
          className="px-4 py-2 bg-red-100 text-red-600 rounded-md text-sm font-medium hover:bg-red-200 transition-colors border border-red-200"
        >
          Test Emergency Protocol (3x Unsafe)
        </button>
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

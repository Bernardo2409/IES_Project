import { useState, useEffect } from "react";
import { ActiveWorkout } from "../components/live-tracker/ActiveWorkout";
import { WorkoutSummary } from "../components/live-tracker/WorkoutSummary";
import { activityApi, readingApi, getCurrentUserId } from "../api";

export default function LiveTracker() {
  const [appState, setAppState] = useState<'running' | 'summary'>('running');
  const [seconds, setSeconds] = useState(0);
  const [reportData, setReportData] = useState<any>(null);

  const [activeActivity, setActiveActivity] = useState<any>(null);
  const userId = getCurrentUserId();

  useEffect(() => {
    const startWorkout = async () => {
      try {
        // Assume-se que o tipo de treino é 'RUNNING' por defeito
        const newActivity = await activityApi.startActivity(userId, 'RUNNING');
        setActiveActivity(newActivity); 
      } catch (error) {
        console.error("Erro ao iniciar treino no backend:", error);
      }
    };

    startWorkout();
  }, [userId]);

  useEffect(() => {
    let interval: any = null;
    if (appState === 'running') {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [appState]);

  useEffect(() => {
    let hrInterval: any = null;
    if (appState === 'running' && activeActivity) {
      hrInterval = setInterval(() => {
        const simulatedHR = Math.floor(Math.random() * (160 - 120 + 1)) + 120; // Batimento entre 120 e 160
        readingApi.postReading(simulatedHR, 'HEART_RATE', activeActivity.id)
          .catch(err => console.error("Erro a enviar batimento cardíaco:", err));
      }, 5000); 
    }
    return () => clearInterval(hrInterval);
  }, [appState, activeActivity, userId]);


  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStop = async () => {
    const dist = seconds * 0.003;
    const calories = Math.floor(seconds * 0.2);
    // Estimate steps based on average running cadence (~156 steps per minute)
    const steps = Math.floor(seconds * 2.6); 
    
    let avgHr = 145; // Default fallback

    if (activeActivity) {
      try {
        // Fetch real heart rate readings for THIS specific activity
        const activityReadings = await readingApi.getActivityReadings(activeActivity.id);
        const hrReadings = activityReadings.filter((r: any) => r.reading_type === 'HEART_RATE');
        
        if (hrReadings.length > 0) {
          const sum = hrReadings.reduce((acc: number, r: any) => acc + Number(r.value), 0);
          avgHr = Math.round(sum / hrReadings.length);
        }

        await activityApi.endActivity(activeActivity.id, {
          distanceKm: parseFloat(dist.toFixed(2)),
          caloriesBurned: calories,
          steps: steps,
          avgHeartRate: avgHr
        });
        setActiveActivity(null);
      } catch (error) {
        console.error("Erro ao finalizar treino no backend:", error);
      }
    }
    
    setReportData({
      distance: dist.toFixed(2),
      duration: formatTime(seconds), 
      pace: "5:20",
      hr: avgHr,
      elevation: Math.floor(dist * 15 + 10),
      calories: calories,
      cadence: Math.floor(Math.random() * 20 + 155),
    });
    
    setAppState('summary');
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {appState === 'running' ? (
        <ActiveWorkout seconds={seconds} formatTime={formatTime} onStop={handleStop} />
      ) : (
        reportData && <WorkoutSummary data={reportData} />
      )}
    </div>
  );
}
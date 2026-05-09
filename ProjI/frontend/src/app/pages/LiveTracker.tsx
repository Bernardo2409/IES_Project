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
        readingApi.postReading(simulatedHR, 'HEART_RATE')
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
    if (activeActivity) {
      try {
        await activityApi.endActivity(activeActivity.id, 'COMPLETED');
        setActiveActivity(null);
      } catch (error) {
        console.error("Erro ao finalizar treino no backend:", error);
      }
    }

    const dist = (Math.random() * 9 + 3);
    const paceSecs = Math.floor(Math.random() * 120 + 270);
    
    setReportData({
      distance: dist.toFixed(2),
      duration: formatTime(seconds), 
      pace: `${Math.floor(paceSecs / 60)}:${(paceSecs % 60).toString().padStart(2, '0')}`,
      hr: Math.floor(Math.random() * 35 + 135),
      elevation: Math.floor(Math.random() * 180 + 20),
      calories: Math.floor(dist * 65),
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
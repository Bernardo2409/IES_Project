import { useState, useEffect } from "react";
import { ActiveWorkout } from "../components/live-tracker/ActiveWorkout";
import { WorkoutSummary } from "../components/live-tracker/WorkoutSummary";
import { activityApi, readingApi, getCurrentUserId } from "../api";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Footprints, Flame, Timer, Activity } from "lucide-react";

export default function LiveTracker() {
  const [appState, setAppState] = useState<'selection' | 'running' | 'summary'>('selection');
  const [selectedType, setSelectedType] = useState<'WALKING' | 'RUNNING'>('RUNNING');
  const [seconds, setSeconds] = useState(0);
  const [reportData, setReportData] = useState<any>(null);

  const [activeActivity, setActiveActivity] = useState<any>(null);
  const userId = getCurrentUserId();

  const startWorkout = async (type: 'WALKING' | 'RUNNING') => {
    try {
      setSelectedType(type);
      const newActivity = await activityApi.startActivity(userId, type);
      setActiveActivity(newActivity);
      setAppState('running');
    } catch (error) {
      console.error("Erro ao iniciar treino no backend:", error);
    }
  };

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
        const min = selectedType === 'RUNNING' ? 120 : 80;
        const max = selectedType === 'RUNNING' ? 160 : 120;
        const simulatedHR = Math.floor(Math.random() * (max - min + 1)) + min;
        readingApi.postReading(simulatedHR, 'HEART_RATE', activeActivity.id)
          .catch(err => console.error("Erro a enviar batimento cardíaco:", err));
      }, 5000); 
    }
    return () => clearInterval(hrInterval);
  }, [appState, activeActivity, userId, selectedType]);


  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStop = async () => {
    const dist = seconds * (selectedType === 'RUNNING' ? 0.003 : 0.0015);
    const calories = Math.floor(seconds * (selectedType === 'RUNNING' ? 0.2 : 0.08));
    const steps = Math.floor(seconds * (selectedType === 'RUNNING' ? 2.6 : 1.8)); 
    
    let avgHr = selectedType === 'RUNNING' ? 145 : 100;

    if (activeActivity) {
      try {
        const activityReadings = await readingApi.getActivityReadings(activeActivity.id);
        const hrReadings = activityReadings.filter((r: any) => r.reading_type === 'HEART_RATE');
        
        if (hrReadings.length > 0) {
          const sum = hrReadings.reduce((acc: number, r: any) => acc + Number(r.value), 0);
          avgHr = Math.round(sum / hrReadings.length);
        }

        // We'll update the name in the summary screen
        await activityApi.endActivity(activeActivity.id, {
          distanceKm: parseFloat(dist.toFixed(2)),
          caloriesBurned: calories,
          steps: steps,
          avgHeartRate: avgHr
        });
        
        // Refresh activeActivity to get the latest state (with endedAt)
        const updatedActivities = await activityApi.getUserActivities(userId);
        const current = updatedActivities.find((a: any) => a.id === activeActivity.id);
        if (current) setActiveActivity(current);

      } catch (error) {
        console.error("Erro ao finalizar treino no backend:", error);
      }
    }
    
    setReportData({
      distance: dist.toFixed(2),
      duration: formatTime(seconds), 
      pace: selectedType === 'RUNNING' ? "5:20" : "12:30",
      hr: avgHr,
      elevation: Math.floor(dist * 15 + 10),
      calories: calories,
      cadence: selectedType === 'RUNNING' ? Math.floor(Math.random() * 20 + 155) : Math.floor(Math.random() * 10 + 110),
      type: selectedType
    });
    
    setAppState('summary');
  };

  if (appState === 'selection') {
    return (
      <div className="p-8 max-w-2xl mx-auto space-y-8 h-[80vh] flex flex-col justify-center">
        <div className="text-center space-y-2">
          <h1 className="text-[32px] font-bold text-[#273240]">Start Activity</h1>
          <p className="text-[#627B87]">Choose your workout type to begin tracking</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card 
            className="p-8 cursor-pointer hover:border-[#707FDD] hover:bg-[#707FDD]/5 transition-all flex flex-col items-center gap-4 group"
            onClick={() => startWorkout('WALKING')}
          >
            <div className="p-4 bg-green-100 rounded-2xl group-hover:bg-green-200 transition-colors">
              <Footprints className="w-12 h-12 text-green-600" />
            </div>
            <div className="text-center">
              <h3 className="text-[20px] font-bold text-[#273240]">Walking</h3>
              <p className="text-[14px] text-[#627B87]">Track steps and steady pace</p>
            </div>
          </Card>

          <Card 
            className="p-8 cursor-pointer hover:border-[#FF6B6B] hover:bg-[#FF6B6B]/5 transition-all flex flex-col items-center gap-4 group"
            onClick={() => startWorkout('RUNNING')}
          >
            <div className="p-4 bg-red-100 rounded-2xl group-hover:bg-red-200 transition-colors">
              <Activity className="w-12 h-12 text-red-600" />
            </div>
            <div className="text-center">
              <h3 className="text-[20px] font-bold text-[#273240]">Running</h3>
              <p className="text-[14px] text-[#627B87]">High intensity tracking</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {appState === 'running' ? (
        <ActiveWorkout seconds={seconds} formatTime={formatTime} onStop={handleStop} type={selectedType} />
      ) : (
        reportData && <WorkoutSummary data={{...reportData, activityId: activeActivity?.id}} />
      )}
    </div>
  );
}
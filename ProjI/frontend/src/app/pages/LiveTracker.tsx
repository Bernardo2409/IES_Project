import { useState, useEffect } from "react";
import { ActiveWorkout } from "../components/live-tracker/ActiveWorkout";
import { WorkoutSummary } from "../components/live-tracker/WorkoutSummary";
import { activityApi, readingApi, userApi, getCurrentUserId } from "../api"; 
import { Card } from "../components/ui/card";
import { Footprints, Activity } from "lucide-react";


export default function LiveTracker() {
  const [appState, setAppState] = useState<'selection' | 'running' | 'summary'>('selection');
  const [selectedType, setSelectedType] = useState<'WALKING' | 'RUNNING'>('RUNNING');
  const [seconds, setSeconds] = useState(0);
  const [reportData, setReportData] = useState<any>(null);
  const [currentPace, setCurrentPace] = useState<string>("0:00");
  const [startTime, setStartTime] = useState<string | null>(null);
  const [hrList, setHrList] = useState<number[]>([]);

  const [activeActivity, setActiveActivity] = useState<any>(null);
  const userId = getCurrentUserId();

  const [userProfile, setUserProfile] = useState<any>(null);
  const FALLBACK_MIN_SAFE_HR = 50;
  const FALLBACK_MAX_SAFE_HR = 120;

  useEffect(() => {
    if (userId) {
      userApi.getUserById(userId)
        .then(data => setUserProfile(data))
        .catch(err => console.error("Erro ao ir buscar limites cardíacos:", err));
    }
  }, [userId]);

  const calculatePace = (type: 'WALKING' | 'RUNNING') => {
    // Base speed in km/h
    const baseSpeed = type === 'RUNNING' ? 11.25 : 4.8; 
    // Add small variation (-10% to +10%)
    const variation = 0.9 + Math.random() * 0.2;
    const speed = baseSpeed * variation;
    
    // Pace = 60 / speed (minutes per km)
    const paceDecimal = 60 / speed;
    const minutes = Math.floor(paceDecimal);
    const seconds = Math.floor((paceDecimal - minutes) * 60);
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const startWorkout = (type: 'WALKING' | 'RUNNING') => {
    setSelectedType(type);
    setCurrentPace(calculatePace(type));
    setStartTime(new Date().toISOString());
    setHrList([]); 
    setAppState('running');
  };

  useEffect(() => {
    let interval: any = null;
    if (appState === 'running') {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [appState]);

  useEffect(() => {
    if (appState === 'running' && seconds > 0 && seconds % 10 === 0) {
      setCurrentPace(calculatePace(selectedType));
    }
  }, [seconds, appState, selectedType]);

  useEffect(() => {
    let hrInterval: any = null;
    
    if (appState === 'running') {
      const maxLimit = userProfile?.heart_rate_max ? Number(userProfile.heart_rate_max) : FALLBACK_MAX_SAFE_HR;
      const minLimit = userProfile?.heart_rate_min ? Number(userProfile.heart_rate_min) : FALLBACK_MIN_SAFE_HR;

      hrInterval = setInterval(() => {
        let min = 80;
        let max = 120;

        if (selectedType === 'RUNNING') {
          min = Math.floor(maxLimit * 0.75);
          max = Math.floor(maxLimit * 1.03);
        } else {
          min = minLimit + 15;
          max = Math.floor(maxLimit * 0.65);
        }

        const simulatedHR = Math.floor(Math.random() * (max - min + 1)) + min;
        
        setHrList(prev => [...prev, simulatedHR]);
        
        readingApi.postReading(simulatedHR, 'HEART_RATE')
          .catch(err => console.error("Error sending heart rate:", err));
      }, 5000); 
    }
    
    return () => clearInterval(hrInterval);
  }, [appState, userId, selectedType, userProfile]);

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

    if (hrList.length > 0) {
      const sum = hrList.reduce((acc, val) => acc + val, 0);
      avgHr = Math.round(sum / hrList.length);
    }

    try {
      const finishedActivity = await activityApi.createFinishedActivity(
        userId, 
        selectedType, 
        startTime!,
        {
          distanceKm: parseFloat(dist.toFixed(2)),
          caloriesBurned: calories,
          steps: steps,
          avgHeartRate: avgHr
        }
      );
      setActiveActivity(finishedActivity);
    } catch (error) {
      console.error("Error finishing workout in the backend:", error);
    }
    
    setReportData({
      distance: dist.toFixed(2),
      duration: formatTime(seconds), 
      pace: currentPace,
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
        <ActiveWorkout seconds={seconds} formatTime={formatTime} onStop={handleStop} type={selectedType} pace={currentPace} />
      ) : (
        reportData && <WorkoutSummary data={{...reportData, activityId: activeActivity?.id}} />
      )}
    </div>
  );
}


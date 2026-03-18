import { useState, useEffect } from "react";
import { ActiveWorkout } from "../components/live-tracker/ActiveWorkout";
import { WorkoutSummary } from "../components/live-tracker/WorkoutSummary";

export default function LiveTracker() {
  const [appState, setAppState] = useState<'running' | 'summary'>('running');
  const [seconds, setSeconds] = useState(0);
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    let interval: any = null;
    if (appState === 'running') {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [appState]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStop = () => {
    const dist = (Math.random() * 9 + 3);
    const paceSecs = Math.floor(Math.random() * 120 + 270);
    const total = Math.floor(dist * paceSecs);
    
    setReportData({
      distance: dist.toFixed(2),
      duration: formatTime(total),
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
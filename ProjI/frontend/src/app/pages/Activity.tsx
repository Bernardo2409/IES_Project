import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Droplets,
  Footprints,
  Heart,
  Edit2,
  Check,
  X
} from "lucide-react";
import { StartActivityBanner } from "../components/activity/StartActivityBanner";
import { PastReportsBanner } from "../components/activity/PastReportsBanner";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { userApi, activityApi, readingApi, getCurrentUserId, User } from "../api";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";

export default function Activity() {
  const [activityMode, setActivityMode] = useState<'idle' | 'walking' | 'running'>('idle');
  const [currentHR, setCurrentHR] = useState(72);
  const isUnsafe = activityMode !== 'idle' && currentHR >= 160;

  const userId = getCurrentUserId();
  const [user, setUser] = useState<User | null>(null);
  const [todayActivities, setTodayActivities] = useState<any[]>([]);
  const [sweatHistory, setSweatHistory] = useState<any[]>([]);
  
  // Weekly goals states
  const [isEditingGoals, setIsEditingGoals] = useState(false);
  const [stepsGoal, setStepsGoal] = useState(70000);
  const [caloriesGoal, setCaloriesGoal] = useState(5000);
  const [minutesGoal, setMinutesGoal] = useState(180);

  // Real progress states
  const [currentSteps, setCurrentSteps] = useState(0);
  const [currentCalories, setCurrentCalories] = useState(0);
  const [currentMinutes, setCurrentMinutes] = useState(0);

  const loadData = async () => {
    try {
      const u = await userApi.getUserById(userId);
      if (u) {
        setUser(u);
        setStepsGoal(u.weekly_steps_goal || 70000);
        setCaloriesGoal(u.weekly_calories_goal || 5000);
        setMinutesGoal(u.weekly_active_minutes_goal || 180);
      }

      const activities = await activityApi.getUserActivities(userId);
      const stepsHistory = await readingApi.getHistory('STEPS', userId);
      const distanceHistory = await readingApi.getHistory('DISTANCE', userId);
      
      // Fetch sweat data
      const sweatData = await readingApi.getHistory('SWEAT', userId);
      if (sweatData && sweatData.length > 0) {
        // Map last 7 days or available data
        const mappedSweat = sweatData.slice(0, 7).map((s: any) => ({
          day: new Date(s.measured_at).toLocaleDateString('en-GB', { weekday: 'short' }),
          value: s.value
        })).reverse();
        setSweatHistory(mappedSweat);
      } else {
        setSweatHistory([]);
      }
      
      const now = new Date();
      // Calculate start of current week (Monday)
      const day = now.getDay() || 7; 
      const startOfWeek = new Date(now);
      startOfWeek.setHours(0, 0, 0, 0);
      startOfWeek.setDate(now.getDate() - day + 1);

      // 1. Calculate Weekly Steps and Distance from raw readings (includes passive)
      const processReadings = (history: any[]) => {
        if (!history || history.length === 0) return 0;
        
        const weeklyData = history
          .filter(r => new Date(r.measured_at) >= startOfWeek)
          .sort((a, b) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime());

        let total = 0;
        let lastValue = 0;

        weeklyData.forEach(r => {
          if (r.value < lastValue) {
            total += r.value;
          } else {
            total += (r.value - lastValue);
          }
          lastValue = r.value;
        });
        return total;
      };

      const totalWeeklySteps = processReadings(stepsHistory);
      const totalWeeklyDistance = processReadings(distanceHistory);

      // 2. Calculate Calories and Minutes
      let calories = 0;
      let minutes = 0;

      activities.forEach((a: any) => {
        const actDate = new Date(a.started_at);
        if (actDate >= startOfWeek && actDate <= now) {
          calories += a.calories_burned || 0;
          if (a.ended_at) {
             const diff = new Date(a.ended_at).getTime() - actDate.getTime();
             minutes += Math.floor(diff / 60000);
          }
        }
      });

      // Simple estimation for passive calories (40 calories per 1000 steps)
      const totalStepsInActivities = activities.reduce((acc: number, a: any) => acc + (a.steps || 0), 0);
      const passiveSteps = Math.max(0, totalWeeklySteps - totalStepsInActivities);
      calories += Math.floor(passiveSteps * 0.04);

      const todayActs = activities.filter((a: any) => {
        if (!a.started_at) return false;
        const actDate = new Date(a.started_at);
        return actDate.getDate() === now.getDate() && 
               actDate.getMonth() === now.getMonth() && 
               actDate.getFullYear() === now.getFullYear();
      });
      
      setTodayActivities(todayActs);
      setCurrentSteps(Math.round(totalWeeklySteps));
      setCurrentCalories(Math.round(calories));
      setCurrentMinutes(minutes);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  // Passive analysis during activity mode
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (activityMode === 'walking') {
      interval = setInterval(() => {
        const nextHR = Math.floor(Math.random() * 45) + 65;
        setCurrentHR(nextHR);
      }, 3000);
    } else if (activityMode === 'running') {
      interval = setInterval(() => {
        const nextHR = Math.floor(Math.random() * 50) + 120;
        setCurrentHR(nextHR);
      }, 3000);
    } else {
      setCurrentHR(72);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [activityMode]);

  const toggleWalk = () => {
    setActivityMode(prev => prev === 'walking' ? 'idle' : 'walking');
  };

  const toggleRun = () => {
    setActivityMode(prev => prev === 'running' ? 'idle' : 'running');
  };

  const saveGoals = async () => {
    if (!user) return;
    await userApi.updateUser(userId, {
      weekly_steps_goal: stepsGoal,
      weekly_calories_goal: caloriesGoal,
      weekly_active_minutes_goal: minutesGoal
    });
    setIsEditingGoals(false);
    loadData();
  };

  const formatDuration = (start: string, end: string | null) => {
    if (!end) return "Ongoing";
    const diff = new Date(end).getTime() - new Date(start).getTime();
    const minutes = Math.floor(diff / 60000);
    return `${minutes} min`;
  };

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const totalDistance = todayActivities.reduce((acc, act) => acc + (Number(act.distance_km) || 0), 0);
  const totalCalories = todayActivities.reduce((acc, act) => acc + (Number(act.calories_burned) || 0), 0);
  const totalMinutes = todayActivities.reduce((acc, act) => {
    if (act.started_at && act.ended_at) {
      const diff = new Date(act.ended_at).getTime() - new Date(act.started_at).getTime();
      return acc + Math.floor(diff / 60000);
    }
    return acc;
  }, 0);

  const weeklyGoalsData = [
    { goal: "Steps", current: currentSteps, target: stepsGoal, setter: setStepsGoal },
    { goal: "Calories", current: currentCalories, target: caloriesGoal, setter: setCaloriesGoal },
    { goal: "Active Minutes", current: currentMinutes, target: minutesGoal, setter: setMinutesGoal },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">
          Activity Tracking
        </h1>
        <p className="text-[#627B87] text-[14px]">
          Monitor your daily activities and achievements
        </p>
      </div>

      <div className="mb-6">
        {activityMode !== 'idle' && (
          <>
            {isUnsafe && (
              <div className="mb-4 rounded-xl border border-[#DC2626] bg-[#FEF2F2] p-4 text-center shadow-lg">
                <p className="text-[#DC2626] text-xl font-extrabold uppercase tracking-wide">
                  WARNING: the heart rate is outside safe values!
                </p>
                <p className="mt-2 text-[#9E1B1B] text-sm font-semibold">
                  It is recommended that you stop and rest.
                </p>
              </div>
            )}

            <Alert className={isUnsafe ? "border-[#FCA5A5] bg-[#FEF2F2]" : "border-[#BFDBFE] bg-[#EFF6FF]"}>
              {isUnsafe ? (
                <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
              ) : (
                <Heart className="h-4 w-4 text-[#2563EB]" />
              )}
              <AlertTitle className="flex items-center gap-2">
                Heart Rate Monitor
                <Badge variant={isUnsafe ? "destructive" : "secondary"}>
                  {currentHR} bpm
                </Badge>
              </AlertTitle>
              <AlertDescription>
                {isUnsafe
                  ? "WARNING: the heart rate is outside safe values!"
                  : "Heart rate within safe range. Continue observing."}
              </AlertDescription>
            </Alert>
          </>
        )}
      </div>

      <StartActivityBanner />

      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-semibold text-[#273240]">Weekly Goals</h2>
          </div>
          {!isEditingGoals ? (
            <Button variant="ghost" size="sm" onClick={() => setIsEditingGoals(true)} className="text-[#627B87] hover:text-[#273240]">
              <Edit2 className="w-4 h-4 mr-2" /> Edit Goals
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => { setIsEditingGoals(false); loadData(); }} className="text-[#DC2626] hover:text-[#9E1B1B] hover:bg-red-50">
                <X className="w-4 h-4 mr-2" /> Cancel
              </Button>
              <Button variant="default" size="sm" onClick={saveGoals} className="bg-[#4ECDC4] hover:bg-[#3ab5ac] text-white">
                <Check className="w-4 h-4 mr-2" /> Save
              </Button>
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {weeklyGoalsData.map((item, index) => {
            const percentage = Math.min((item.current / item.target) * 100, 100);
            return (
              <Card
                key={index}
                className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[14px] font-semibold text-[#273240]">{item.goal}</p>
                </div>
                <div className="mb-2">
                  {isEditingGoals ? (
                    <Input 
                      type="number" 
                      value={item.target} 
                      onChange={(e) => item.setter(Number(e.target.value))} 
                      className="text-[20px] font-bold text-[#707FDD] h-10 w-full"
                    />
                  ) : (
                    <p className="text-[24px] font-bold text-[#707FDD]">
                      {item.current.toLocaleString()}
                      <span className="text-[14px] text-[#627B87] font-normal ml-1">
                        / {item.target.toLocaleString()}
                      </span>
                    </p>
                  )}
                </div>
                {!isEditingGoals && (
                  <>
                    <Progress value={percentage} className="h-2" />
                    <p className="text-[12px] text-[#627B87] mt-2">
                      {Math.round(percentage)}% completed
                    </p>
                  </>
                )}
              </Card>
            );
          })}
          {!isEditingGoals && (
            <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col items-center justify-center">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${activityMode !== 'idle' ? "bg-green-500 animate-pulse" : "bg-slate-300"}`}></div>
                <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">Status</p>
              </div>
              <span className="text-[16px] font-bold text-[#273240] mt-1">
                {activityMode !== 'idle' ? (isUnsafe ? "Risk" : activityMode === 'running' ? "Running" : "Walking") : "Standby"}
              </span>
              <div className="flex gap-2 mt-4">
                <Button size="sm" variant="outline" onClick={toggleWalk} className="text-[10px] h-7 px-2">
                  {activityMode === 'walking' ? 'Stop' : 'Walk'}
                </Button>
                <Button size="sm" variant="outline" onClick={toggleRun} className="text-[10px] h-7 px-2">
                  {activityMode === 'running' ? 'Stop' : 'Run'}
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-[#707FDD]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Today's Activities</h2>
        </div>
        <div className="space-y-4">
          {todayActivities.length === 0 ? (
            <p className="text-[#627B87] text-center p-4">No activities recorded today yet.</p>
          ) : (
            todayActivities.map((activity) => (
              <Card
                key={activity.id}
                className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-[#707FDD]/10 rounded-lg">
                      <Footprints className="w-6 h-6 text-[#707FDD]" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-[#273240] mb-1">
                        {activity.custom_name || activity.activity_type || "Activity"}
                      </h3>
                      <p className="text-[14px] text-[#627B87]">
                        {formatTime(activity.started_at)} · {formatDuration(activity.started_at, activity.ended_at)}
                      </p>
                      {activity.avg_heart_rate && (
                        <p className="text-[12px] text-red-500 font-medium flex items-center gap-1 mt-1">
                          <Heart className="w-3 h-3" /> {activity.avg_heart_rate} bpm (Avg)
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[18px] font-bold text-[#707FDD] mb-1">
                      {activity.calories_burned || 0} cal
                    </p>
                    <p className="text-[12px] text-[#627B87]">{activity.distance_km ? activity.distance_km + ' km' : '-'}</p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm text-center">
          <p className="text-[20px] font-bold text-[#707FDD]">{totalDistance.toFixed(1)}</p>
          <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">km walked</p>
        </Card>
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm text-center">
          <p className="text-[20px] font-bold text-[#FF6B6B]">{totalCalories}</p>
          <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">cal burned</p>
        </Card>
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm text-center">
          <p className="text-[20px] font-bold text-[#4ECDC4]">{totalMinutes}</p>
          <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">active mins</p>
        </Card>

        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col items-center justify-center">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${activityMode !== 'idle' ? "bg-green-500 animate-pulse" : "bg-slate-300"}`}></div>
            <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium">Status</p>
          </div>
          <span className="text-[16px] font-bold text-[#273240] mt-1">
            {activityMode !== 'idle' ? (isUnsafe ? "Risk" : activityMode === 'running' ? "Running" : "Walking") : "Standby"}
          </span>
        </Card>
      </div>

      {/* Sweat Loss Data */}
      {sweatHistory.length > 0 && (
        <div className="mt-8">
          <h2 className="text-[20px] font-semibold text-[#273240] mb-4 flex items-center gap-2">
            <Droplets className="w-5 h-5 text-[#4ECDC4]" /> Sweat Loss
          </h2>
          <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium mb-2">Average Sweat Loss</p>
                <p className="text-[28px] font-bold text-[#4ECDC4]">
                  {(sweatHistory.reduce((sum, s) => sum + s.value, 0) / sweatHistory.length).toFixed(0)} ml
                </p>
                <p className="text-[12px] text-[#627B87] mt-2">Last 7 days</p>
              </div>
              <div>
                <p className="text-[12px] text-[#627B87] uppercase tracking-wider font-medium mb-2">Latest Reading</p>
                <p className="text-[28px] font-bold text-[#4ECDC4]">
                  {sweatHistory[sweatHistory.length - 1]?.value || 0} ml
                </p>
                <p className="text-[12px] text-[#627B87] mt-2">{sweatHistory[sweatHistory.length - 1]?.day}</p>
              </div>
            </div>
          </Card>
        </div>
      )}
      <PastReportsBanner />
    </div>
  );
}
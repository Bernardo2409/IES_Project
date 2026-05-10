import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Footprints,
  Heart,
  Play,
  Square,
  Target,
  Trophy,
} from "lucide-react";
import { StartActivityBanner } from "../components/activity/StartActivityBanner";
import { PastReportsBanner } from "../components/activity/PastReportsBanner";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { Progress } from "../components/ui/progress";
import { StartWalkBanner } from "../components/activity/StartWalkBanner";


const activities = [
  {
    id: 1,
    name: "Morning Run",
    time: "7:00 AM",
    duration: "45 min",
    calories: 420,
    distance: "5.2 km",
  },
  {
    id: 2,
    name: "Gym Workout",
    time: "6:00 PM",
    duration: "60 min",
    calories: 380,
    distance: "-",
  },
  {
    id: 3,
    name: "Evening Walk",
    time: "8:30 PM",
    duration: "30 min",
    calories: 150,
    distance: "2.1 km",
  },
];

const weeklyGoals = [
  { goal: "Steps", current: 56340, target: 70000 },
  { goal: "Calories", current: 3640, target: 5000 },
  { goal: "Active Minutes", current: 135, target: 180 },
];

export default function Activity() {
  const [activityMode, setActivityMode] = useState<'idle' | 'walking' | 'running'>('idle');
  const [currentHR, setCurrentHR] = useState(72);
  const isUnsafe = activityMode !== 'idle' && currentHR >= 160; // Adjusted unsafe limit slightly for running mode possibility

  // Passive analysis during activity mode
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    if (activityMode === 'walking') {
      interval = setInterval(() => {
        // Simulates heart rate fluctuation during the walk (65-110)
        const nextHR = Math.floor(Math.random() * 45) + 65;
        setCurrentHR(nextHR);
      }, 3000);
    } else if (activityMode === 'running') {
      interval = setInterval(() => {
        // Simulates heart rate fluctuation during the run (120-170)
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

      <Card className="mb-8 overflow-hidden border border-[#E5E7EB] rounded-xl shadow-sm">
        <div className="relative h-[240px]">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1540474211005-7c8a448f69e6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaXRuZXNzJTIwYWN0aXZpdHklMjB3b3Jrb3V0fGVufDF8fHx8MTc3MzU5Mjc4N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Fitness Activity"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-end">
            <div className="p-6">
              <p className="text-white text-[24px] font-bold">Keep Moving Forward</p>
              <p className="text-white/80 text-[14px]">Every step counts towards your goals</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="mb-6">
        {activityMode !== 'idle' && isUnsafe && (
          <div className="mb-4 rounded-xl border border-[#DC2626] bg-[#FEF2F2] p-4 text-center shadow-lg">
            <p className="text-[#DC2626] text-xl font-extrabold uppercase tracking-wide">
              WARNING: the heart rate is out of the safe values!
            </p>
            <p className="mt-2 text-[#9E1B1B] text-sm font-semibold">
              It is recomended that you stop and rest.
            </p>
          </div>
        )}

        {activityMode !== 'idle' ? (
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
                ? "WARNING: the heart rate is out of the safe values!"
                : "Heart rate within safe range. Continue observing."}
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="border-[#D1D5DB] bg-[#F8FAFC]">
            <Heart className="h-4 w-4 text-[#64748B]" />
            <AlertTitle className="flex items-center gap-2">
              Activity mode off
              <Badge variant="secondary">{currentHR} bpm</Badge>
            </AlertTitle>
            <AlertDescription>
              Activate walking or running mode for a dynamic measure of the heart rate.
            </AlertDescription>
          </Alert>
        )}
      </div>

      <StartActivityBanner />
      <StartWalkBanner mode={activityMode} onToggleWalk={toggleWalk} onToggleRun={toggleRun} />

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-[20px] font-semibold text-[#273240]">Weekly Goals</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {weeklyGoals.map((item, index) => {
            const percentage = (item.current / item.target) * 100;
            return (
              <Card
                key={index}
                className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex flex-col"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[14px] font-semibold text-[#273240]">{item.goal}</p>
                </div>
                <div className="mb-2">
                  <p className="text-[24px] font-bold text-[#707FDD]">
                    {item.current.toLocaleString()}
                    <span className="text-[14px] text-[#627B87] font-normal ml-1">
                      / {item.target.toLocaleString()}
                    </span>
                  </p>
                </div>
                <Progress value={percentage} className="h-2" />
                <p className="text-[12px] text-[#627B87] mt-2">
                  {Math.round(percentage)}% completed
                </p>
              </Card>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-[#707FDD]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Today's Activities</h2>
        </div>
        <div className="space-y-4">
          {activities.map((activity) => (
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
                      {activity.name}
                    </h3>
                    <p className="text-[14px] text-[#627B87]">
                      {activity.time} · {activity.duration}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[18px] font-bold text-[#707FDD] mb-1">
                    {activity.calories} cal
                  </p>
                  <p className="text-[12px] text-[#627B87]">{activity.distance}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-[#707FDD]/5 text-center">
          <p className="text-[24px] font-bold text-[#707FDD]">12.5</p>
          <p className="text-[12px] text-[#627B87]">km walked</p>
        </Card>
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-[#FF6B6B]/5 text-center">
          <p className="text-[24px] font-bold text-[#FF6B6B]">950</p>
          <p className="text-[12px] text-[#627B87]">calories burned</p>
        </Card>
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-[#4ECDC4]/5 text-center">
          <p className="text-[24px] font-bold text-[#4ECDC4]">135</p>
          <p className="text-[12px] text-[#627B87]">active minutes</p>
        </Card>

        <Card className="p-8 flex flex-col items-center justify-center">
          <Footprints
            className={`w-16 h-16 mb-4 ${activityMode !== 'idle' ? "text-[#707FDD]" : "text-gray-300"}`}
          />
          <p className="text-sm uppercase tracking-widest text-[#627B87]">Activity Status</p>
          <span className="text-4xl font-bold text-[#273240]">
            {activityMode !== 'idle' ? (isUnsafe ? "Risk Detected" : activityMode === 'running' ? "Running Pace" : "Stable Pace") : "Standby"}
          </span>
        </Card>
      </div>
      <PastReportsBanner />
    </div>
  );
}
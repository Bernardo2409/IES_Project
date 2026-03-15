import { Calendar, Award, TrendingUp, Activity } from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";

const monthlyStats = {
  totalSteps: 284500,
  totalCalories: 14230,
  activeMinutes: 1680,
  avgSleep: 7.6,
};

const achievements = [
  { id: 1, title: "10K Steps Master", description: "Reached 10,000 steps for 15 days in a row", icon: "🏆", earned: "March 10, 2026" },
  { id: 2, title: "Early Bird", description: "Woke up before 6 AM for 7 consecutive days", icon: "🌅", earned: "March 5, 2026" },
  { id: 3, title: "Sleep Champion", description: "Maintained 8+ hours of sleep for a week", icon: "😴", earned: "March 12, 2026" },
  { id: 4, title: "Fitness Streak", description: "Completed workouts for 30 days straight", icon: "💪", earned: "March 1, 2026" },
];

const weeklyRecap = [
  { week: "Week 1", steps: 65200, calories: 3240, sleep: 7.2 },
  { week: "Week 2", steps: 72400, calories: 3610, sleep: 7.8 },
  { week: "Week 3", steps: 68900, calories: 3440, sleep: 7.4 },
  { week: "Week 4", steps: 78000, calories: 3940, sleep: 7.9 },
];

const healthInsights = [
  {
    category: "Sleep",
    status: "excellent",
    message: "Your sleep quality has improved by 15% this month. Keep maintaining your bedtime routine!",
  },
  {
    category: "Activity",
    status: "good",
    message: "You're averaging 9,483 steps per day. Just 517 more steps to reach your 10K goal!",
  },
  {
    category: "Consistency",
    status: "warning",
    message: "Weekend activity drops by 22%. Try to stay active on Saturdays and Sundays.",
  },
];

export default function Recap() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">Monthly Recap</h1>
        <p className="text-[#627B87] text-[14px]">March 2026 - Your health journey summary</p>
      </div>

      {/* Monthly Overview */}
      <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#707FDD]/10 to-white shadow-sm mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-[#707FDD] rounded-lg">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-[20px] font-semibold text-[#273240]">March 2026 Overview</h2>
            <p className="text-[14px] text-[#627B87]">Your best month yet!</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-2">Total Steps</p>
            <p className="text-[32px] font-bold text-[#707FDD]">{monthlyStats.totalSteps.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-2">Calories Burned</p>
            <p className="text-[32px] font-bold text-[#FF6B6B]">{monthlyStats.totalCalories.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-2">Active Minutes</p>
            <p className="text-[32px] font-bold text-[#4ECDC4]">{monthlyStats.activeMinutes.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-2">Avg Sleep</p>
            <p className="text-[32px] font-bold text-[#FFB347]">{monthlyStats.avgSleep}h</p>
          </div>
        </div>
      </Card>

      {/* Achievements */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-[#FFB347]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Achievements Unlocked</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement) => (
            <Card key={achievement.id} className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                <div className="text-[40px]">{achievement.icon}</div>
                <div className="flex-1">
                  <h3 className="text-[16px] font-semibold text-[#273240] mb-1">{achievement.title}</h3>
                  <p className="text-[14px] text-[#627B87] mb-2">{achievement.description}</p>
                  <Badge variant="secondary" className="text-[11px]">
                    Earned: {achievement.earned}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Weekly Breakdown */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-[#707FDD]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Weekly Breakdown</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {weeklyRecap.map((week, index) => (
            <Card key={index} className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
              <h3 className="text-[16px] font-semibold text-[#273240] mb-4">{week.week}</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-[12px] text-[#627B87] mb-1">Steps</p>
                  <p className="text-[20px] font-bold text-[#707FDD]">{week.steps.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[12px] text-[#627B87] mb-1">Calories</p>
                  <p className="text-[20px] font-bold text-[#FF6B6B]">{week.calories.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[12px] text-[#627B87] mb-1">Sleep Avg</p>
                  <p className="text-[20px] font-bold text-[#FFB347]">{week.sleep}h</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Health Insights */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-[#4ECDC4]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Health Insights</h2>
        </div>
        <div className="space-y-4">
          {healthInsights.map((insight, index) => {
            const statusColors = {
              excellent: "bg-green-50 border-green-200",
              good: "bg-blue-50 border-blue-200",
              warning: "bg-yellow-50 border-yellow-200",
            };
            const badgeColors = {
              excellent: "bg-green-100 text-green-800",
              good: "bg-blue-100 text-blue-800",
              warning: "bg-yellow-100 text-yellow-800",
            };
            
            return (
              <Card 
                key={index} 
                className={`p-6 rounded-xl shadow-sm border ${statusColors[insight.status as keyof typeof statusColors]}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-[16px] font-semibold text-[#273240]">{insight.category}</h3>
                      <Badge className={`text-[11px] ${badgeColors[insight.status as keyof typeof badgeColors]}`}>
                        {insight.status}
                      </Badge>
                    </div>
                    <p className="text-[14px] text-[#627B87]">{insight.message}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Next Goals */}
      <Card className="mt-8 p-8 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#4ECDC4]/10 to-white shadow-sm">
        <h2 className="text-[20px] font-semibold text-[#273240] mb-4">Goals for April</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-[#707FDD] rounded-full mt-2"></div>
            <div>
              <p className="text-[14px] font-semibold text-[#273240]">Increase daily steps to 11,000</p>
              <p className="text-[12px] text-[#627B87]">Current average: 9,483 steps</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-[#FFB347] rounded-full mt-2"></div>
            <div>
              <p className="text-[14px] font-semibold text-[#273240]">Maintain 8+ hours of sleep</p>
              <p className="text-[12px] text-[#627B87]">Current average: 7.6 hours</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-2 h-2 bg-[#4ECDC4] rounded-full mt-2"></div>
            <div>
              <p className="text-[14px] font-semibold text-[#273240]">Improve weekend activity</p>
              <p className="text-[12px] text-[#627B87]">Fill the 22% activity gap</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

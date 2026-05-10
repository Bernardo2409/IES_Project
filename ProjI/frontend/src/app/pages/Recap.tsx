import { NavLink } from "react-router-dom";
import { 
  Calendar, Award, TrendingUp, Activity, 
  Heart, Footprints, Flame, AlertCircle, Target, ArrowRight, Trophy, Route, Moon
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { HealthInsightCard } from "../components/recap/HealthInsightCard";
import { AchievementCard } from "../components/recap/AchievementCard";
import { MonthlyPreviewCard } from "../components/recap/MonthlyPreviewCard";
import { WeeklyPreviewCard } from "../components/recap/WeeklyPreviewCard";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";

type ActivityCategory = "Steps" | "Distance" | "Sleep" | "General";
type AchievementTier = "Silver" | "Gold" | "Platinum";

interface Achievement {
  id: number;
  title: string;
  description: string;
  earned: string;
  category: ActivityCategory;
  tier: AchievementTier;
}

const achievements: Achievement[] = [
  { id: 1, title: "10K Master", description: "Hit 10k steps for 15 days", earned: "Mar 15", category: "Steps", tier: "Gold" },
  { id: 2, title: "5K Starter", description: "Hit 5k steps for 7 days", earned: "Mar 5", category: "Steps", tier: "Silver" },
  { id: 3, title: "Marathon Pace", description: "Maintained target pace for 15km", earned: "Mar 28", category: "Distance", tier: "Platinum" },
  { id: 4, title: "Half Marathon", description: "Ran 21km in one session", earned: "Mar 20", category: "Distance", tier: "Gold" },
  { id: 5, title: "Sleep Champ", description: "8+ hours of sleep for a week", earned: "Mar 12", category: "Sleep", tier: "Platinum" },
  { id: 6, title: "Early Bird", description: "Woke up before 6 AM 7 days in a row", earned: "Mar 5", category: "Sleep", tier: "Silver" },
  { id: 7, title: "Stepping Up", description: "Hit 15k steps in a day", earned: "Mar 10", category: "Steps", tier: "Platinum" },
  { id: 8, title: "First 5K", description: "Completed your first 5K run", earned: "Feb 10", category: "Distance", tier: "Silver" },
];

const categories: ActivityCategory[] = ["Steps", "Distance", "Sleep"];

const healthInsights = [
  {
    category: "Training Progress",
    status: "excellent",
    message: "Your average pace improved by 15s/km this week. You are on track for your marathon goal!",
  },
  {
    category: "Consistency",
    status: "warning",
    message: "Weekend activity drops by 22%. Try to stay active on Saturdays and Sundays.",
  },
  {
    category: "Cardiac Wellness",
    status: "good",
    message: "Your heart rate remained stable during today's walk. No anomalies detected.",
  },
];

export default function Recap() {

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      
      {/* HEADER=======*/}
      <div>
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">History & Recaps</h1>
        <p className="text-[#627B87] text-[14px]">Your overall health journey summary and quick insights.</p>
      </div>

      {/*DAILY OVERVIEW=============*/}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-[#4ECDC4]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Daily Overview (Today)</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center gap-4">
            <div className="p-4 bg-red-50 rounded-full"><Heart className="w-6 h-6 text-red-500" /></div>
            <div>
              <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Avg Heart Rate</p>
              <p className="text-[24px] font-bold text-[#273240]">72 <span className="text-[14px] font-normal text-[#627B87]">bpm</span></p>
            </div>
          </Card>
          <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center gap-4">
            <div className="p-4 bg-blue-50 rounded-full"><Footprints className="w-6 h-6 text-blue-500" /></div>
            <div>
              <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Steps Taken</p>
              <p className="text-[24px] font-bold text-[#273240]">6,430</p>
            </div>
          </Card>
          <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm flex items-center gap-4">
            <div className="p-4 bg-orange-50 rounded-full"><Flame className="w-6 h-6 text-orange-500" /></div>
            <div>
              <p className="text-[#627B87] text-[12px] uppercase tracking-wider mb-1">Calories Burned</p>
              <p className="text-[24px] font-bold text-[#273240]">1,850 <span className="text-[14px] font-normal text-[#627B87]">kcal</span></p>
            </div>
          </Card>
        </div>
      </section>

      {/*GOALS=============*/}
      <section>
        <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-gradient-to-r from-[#4ECDC4]/10 to-transparent shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Target className="w-5 h-5 text-[#273240]" />
            <h2 className="text-[16px] font-semibold text-[#273240]">April Goals:</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:justify-end">
            <Badge variant="outline" className="bg-white px-3 py-1.5 text-[13px] flex items-center gap-2 border-[#E5E7EB] shadow-sm">
              <div className="w-2 h-2 bg-[#707FDD] rounded-full"></div> 11k Steps/day
            </Badge>
            <Badge variant="outline" className="bg-white px-3 py-1.5 text-[13px] flex items-center gap-2 border-[#E5E7EB] shadow-sm">
              <div className="w-2 h-2 bg-[#FFB347] rounded-full"></div> 8+ Hours Sleep
            </Badge>
            <Badge variant="outline" className="bg-white px-3 py-1.5 text-[13px] flex items-center gap-2 border-[#E5E7EB] shadow-sm">
              <div className="w-2 h-2 bg-[#4ECDC4] rounded-full"></div> Active Weekends
            </Badge>
          </div>
        </Card>
      </section>

      {/* RECAPS ================*/}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WeeklyPreviewCard />
        <MonthlyPreviewCard />
      </section>

      {/* 4. ACHIEVEMENTS & HEALTH INSIGHTS===============*/}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Achievements */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-[#FFB347]" />
            <h2 className="text-[20px] font-semibold text-[#273240]">Achievements</h2>
          </div>
          
          <Accordion type="single" collapsible className="w-full border border-[#E5E7EB] rounded-xl bg-white px-4">
            {categories.map((category) => {
              const categoryAchievements = achievements.filter(a => a.category === category);
              if (categoryAchievements.length === 0) return null;
              
              return (
                <AccordionItem key={category} value={category} className="last:border-b-0">
                  <AccordionTrigger className="text-[15px] font-semibold text-[#273240] hover:no-underline">
                    {category}
                  </AccordionTrigger>
                  <AccordionContent>
                    <Accordion type="single" collapsible className="w-full">
                      {(["Platinum", "Gold", "Silver"] as AchievementTier[]).map((tier) => {
                        const tierAchievements = categoryAchievements.filter(a => a.tier === tier);
                        if (tierAchievements.length === 0) return null;

                        return (
                          <AccordionItem key={tier} value={tier} className="border-b-0 mb-1">
                            <AccordionTrigger className="text-[13px] font-medium text-[#627B87] py-2 hover:no-underline">
                              {tier} Medals
                            </AccordionTrigger>
                            <AccordionContent>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 pb-2">
                                {tierAchievements.map((achievement) => (
                                  <AchievementCard 
                                    key={achievement.id}
                                    title={achievement.title}
                                    description={achievement.description}
                                    tier={achievement.tier}
                                  />
                                ))}
                              </div>
                            </AccordionContent>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </section>

        {/* Health Insights */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-[#4ECDC4]" />
            <h2 className="text-[20px] font-semibold text-[#273240]">Health Insights</h2>
          </div>
          <div className="space-y-2">
            {healthInsights.map((insight, index) => (
              <HealthInsightCard key={index} insight={insight as any} />
            ))}
          </div>
        </section>
      </div>

    </div>
  );
}
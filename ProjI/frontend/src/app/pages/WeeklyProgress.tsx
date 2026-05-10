import { useState } from "react";
import { NavLink } from "react-router-dom";
import { 
  ArrowLeft, Timer, Route, TrendingUp, Activity, 
  Flame, Target, BarChart2, List, ChevronDown
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger 
} from "../components/ui/dropdown-menu";

import { StatCard } from "../components/weekly/StatCard";
import { WeeklyListItem } from "../components/weekly/WeeklyListItem";

const weeklyData = [
  { id: 0, week: "Week 4", label: "Current", distance: 58.5, pace: "5:05", activeTime: "5h 50m", calories: 4100, compDistance: "+13.5 km", compPace: "25s faster", compTime: "+1h 05m", compCalories: "+900 kcal", isBetter: true },
  { id: 1, week: "Week 3", label: "", distance: 45.0, pace: "5:30", activeTime: "4h 45m", calories: 3200, compDistance: "+6.5 km", compPace: "20s faster", compTime: "+40m", compCalories: "+300 kcal", isBetter: true },
  { id: 2, week: "Week 2", label: "", distance: 38.5, pace: "5:50", activeTime: "4h 05m", calories: 2900, compDistance: "+16.5 km", compPace: "25s faster", compTime: "+1h 35m", compCalories: "+1100 kcal", isBetter: true },
  { id: 3, week: "Week 1", label: "Start", distance: 22.0, pace: "6:15", activeTime: "2h 30m", calories: 1800, compDistance: "-", compPace: "-", compTime: "-", compCalories: "-", isBetter: null },
];

export default function WeeklyProgress() {
  const [selectedWeekId, setSelectedWeekId] = useState(0);
  const [isChartView, setIsChartView] = useState(true);
  const [weeklyGoal, setWeeklyGoal] = useState(60);

  const currentWeek = weeklyData.find(w => w.id === selectedWeekId) || weeklyData[0];

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      
      <NavLink to="/recap" className="flex items-center gap-2 text-[#627B87] hover:text-[#707FDD] transition-colors w-fit font-medium">
        <ArrowLeft className="w-4 h-4" /> Back to Recaps Dashboard
      </NavLink>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-[32px] font-bold text-[#273240] mb-2">Weekly Evolution</h1>
          <p className="text-[#627B87] text-[14px]">Track your marathon build-up and compare past weeks.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button 
              onClick={() => setIsChartView(true)} 
              className={`px-4 py-1.5 rounded-md text-[13px] font-semibold flex items-center gap-2 transition-all ${isChartView ? 'bg-white shadow-sm text-[#707FDD]' : 'text-[#627B87] hover:text-[#273240]'}`}
            >
              <BarChart2 className="w-4 h-4"/> Chart
            </button>
            <button 
              onClick={() => setIsChartView(false)} 
              className={`px-4 py-1.5 rounded-md text-[13px] font-semibold flex items-center gap-2 transition-all ${!isChartView ? 'bg-white shadow-sm text-[#707FDD]' : 'text-[#627B87] hover:text-[#273240]'}`}
            >
              <List className="w-4 h-4"/> List
            </button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none">
              <Badge className="bg-[#707FDD]/10 text-[#707FDD] border-[#707FDD]/30 text-[14px] px-4 py-2 flex items-center gap-2 hover:bg-[#707FDD]/20 transition-colors cursor-pointer">
                <Target className="w-4 h-4" /> Marathon Goal: {weeklyGoal}km/week <ChevronDown className="w-3 h-3 opacity-70 ml-1" />
              </Badge>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {[30, 40, 50, 60, 70].map(goal => (
                <DropdownMenuItem key={goal} onClick={() => setWeeklyGoal(goal)} className="cursor-pointer font-medium">
                  {goal} km / week
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </div>

      {/* VIEW 1: GRAPH =======*/}
      {isChartView ? (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* GRAPH fica para comunicar com o setSelectedWeekId */}
          <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-[#707FDD]" />
              <h2 className="text-[18px] font-semibold text-[#273240]">Distance Build-up</h2>
            </div>
            <p className="text-[13px] text-[#627B87] mb-8">Select a bar to view that week's specific performance against your {weeklyGoal}km goal.</p>

            <div className="flex items-end justify-between h-56 gap-2 sm:gap-4 mt-6">
              {[...weeklyData].reverse().map((w) => {
                const isSelected = selectedWeekId === w.id;
                const barHeight = Math.min((w.distance / weeklyGoal) * 100, 100);
                
                return (
                  <div key={w.id} onClick={() => setSelectedWeekId(w.id)} className="flex flex-col items-center flex-1 cursor-pointer group h-full justify-end">
                    
                    <div className={`mb-2 px-2 py-1 bg-[#273240] text-white text-[11px] rounded transition-opacity duration-300 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                      {w.distance} km
                    </div>          
                    <div className={`w-full max-w-[60px] relative flex justify-center items-end h-full rounded-t-md overflow-hidden border-b-2 border-slate-200 transition-colors duration-300 ${isSelected ? 'bg-[#707FDD]/15' : 'bg-[#707FDD]/5 group-hover:bg-[#707FDD]/10'}`}>
                      <div 
                        className={`w-full rounded-t-md transition-all duration-500 ease-out ${isSelected ? 'bg-[#707FDD] shadow-[0_0_15px_rgba(112,127,221,0.4)]' : 'bg-[#707FDD]/40 group-hover:bg-[#707FDD]/60'}`} 
                        style={{ height: `${barHeight}%` }}
                      ></div>
                    </div>
                    
                    <p className={`mt-3 text-[13px] font-bold transition-colors ${isSelected ? 'text-[#707FDD]' : 'text-[#627B87]'}`}>{w.week}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <div>
            <h3 className="text-[20px] font-bold text-[#273240] mb-4">
              Stats for <span className="text-[#707FDD]">{currentWeek.week}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Distance" value={currentWeek.distance} unit="km" comparison={currentWeek.compDistance} isBetter={currentWeek.isBetter} icon={<Route className="w-5 h-5 text-[#707FDD]" />} />
              <StatCard title="Avg Pace" value={currentWeek.pace} unit="/km" comparison={currentWeek.compPace} isBetter={currentWeek.isBetter} icon={<Timer className="w-5 h-5 text-[#707FDD]" />} />
              <StatCard title="Active Time" value={currentWeek.activeTime} comparison={currentWeek.compTime} isBetter={null} icon={<Activity className="w-5 h-5 text-[#4ECDC4]" />} />
              <StatCard title="Calories" value={currentWeek.calories} unit="kcal" comparison={currentWeek.compCalories} isBetter={null} icon={<Flame className="w-5 h-5 text-[#FFB347]" />} />
            </div>
          </div>
        </div>
      ) : (

      /* VIEW 2: LIST========*/
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {weeklyData.map((w, index) => (
            <WeeklyListItem key={w.id} week={w} weeklyGoal={weeklyGoal} isCurrent={index === 0} />
          ))}
        </div>
      )}

    </div>
  );
}
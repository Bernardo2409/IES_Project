import { NavLink } from "react-router";
import { ArrowLeft, MapPin, Heart, TrendingUp, Flame, Route } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";

export function WorkoutSummary({ data }: { data: any }) {
  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-[24px] font-bold text-[#273240] mb-1 flex items-center gap-2">
            <Badge className="bg-green-500 hover:bg-green-600 text-white">Completed</Badge> Afternoon Run
          </h2>
          <p className="text-[#627B87] text-[14px]">Just now • Aveiro, Portugal</p>
        </div>
        <NavLink to="/activity" className="bg-slate-100 text-[#273240] font-semibold text-[14px] px-4 py-2 rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Save & Return
        </NavLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 p-1 border-[#E5E7EB] rounded-2xl bg-white shadow-sm overflow-hidden h-[300px] relative">
          <div className="absolute inset-0 bg-slate-100 flex flex-col items-center justify-center text-[#627B87]">
            <MapPin className="w-12 h-12 opacity-40 mb-2" />
            <p className="font-medium">GPS Route Map View</p>
          </div>
          <svg className="absolute inset-0 w-full h-full opacity-50" preserveAspectRatio="none">
            <path d="M 50,200 Q 150,50 250,150 T 450,100 T 600,200" fill="transparent" stroke="#707FDD" strokeWidth="6" strokeLinecap="round" strokeDasharray="10 10"/>
          </svg>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-2xl bg-[#707FDD]/5 shadow-sm flex flex-col justify-center space-y-6">
          <div><p className="text-[#627B87] text-[12px] uppercase mb-1">Final Distance</p><p className="text-[36px] font-bold text-[#707FDD] leading-none">{data.distance} <span className="text-[16px]">km</span></p></div>
          <div><p className="text-[#627B87] text-[12px] uppercase mb-1">Duration</p><p className="text-[28px] font-bold text-[#273240] leading-none">{data.duration}</p></div>
          <div><p className="text-[#627B87] text-[12px] uppercase mb-1">Avg Pace</p><p className="text-[28px] font-bold text-[#273240] leading-none">{data.pace} <span className="text-[14px]">/km</span></p></div>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5 border-slate-100 bg-slate-50 shadow-none"><Heart className="w-5 h-5 text-red-500 mb-3" /><p className="text-[#627B87] text-[12px] uppercase">Avg Heart Rate</p><p className="text-[20px] font-bold">{data.hr} bpm</p></Card>
        <Card className="p-5 border-slate-100 bg-slate-50 shadow-none"><TrendingUp className="w-5 h-5 text-[#FFB347] mb-3" /><p className="text-[#627B87] text-[12px] uppercase">Elevation Gain</p><p className="text-[20px] font-bold">{data.elevation} m</p></Card>
        <Card className="p-5 border-slate-100 bg-slate-50 shadow-none"><Flame className="w-5 h-5 text-orange-500 mb-3" /><p className="text-[#627B87] text-[12px] uppercase">Calories</p><p className="text-[20px] font-bold">{data.calories} kcal</p></Card>
        <Card className="p-5 border-slate-100 bg-slate-50 shadow-none"><Route className="w-5 h-5 text-[#4ECDC4] mb-3" /><p className="text-[#627B87] text-[12px] uppercase">Cadence</p><p className="text-[20px] font-bold">{data.cadence} spm</p></Card>
      </div>
    </div>
  );
}
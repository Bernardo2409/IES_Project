import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, MapPin, Heart, TrendingUp, Flame, Route, Edit2, Check } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { activityApi } from "../../api";
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet with Webpack/Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export function WorkoutSummary({ data }: { data: any }) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [customName, setCustomName] = useState(data.type === 'RUNNING' ? "Afternoon Run" : "Daily Walk");
  const [isSaving, setIsSaving] = useState(false);

  // Aveiro coordinates
  const aveiroCenter: [number, number] = [40.6405, -8.6538];
  
  // Generate a simulated route polyline based on the distance
  const generateSimulatedRoute = () => {
    const route: [number, number][] = [aveiroCenter];
    const numPoints = 10;
    const distanceScale = parseFloat(data.distance) * 0.005; // Arbitrary scale for visualization

    for (let i = 1; i < numPoints; i++) {
      const prev = route[i - 1];
      route.push([
        prev[0] + (Math.random() - 0.5) * distanceScale,
        prev[1] + (Math.random() - 0.5) * distanceScale
      ]);
    }
    return route;
  };

  const [simulatedRoute] = useState(generateSimulatedRoute());

  const handleSaveName = async () => {
    if (!data.activityId) return;
    setIsSaving(true);
    try {
      await activityApi.endActivity(data.activityId, {
        customName: customName
      });
      setIsEditingName(false);
    } catch (error) {
      console.error("Error saving custom name:", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-500">
      <div className="flex items-center justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <Badge className="bg-green-500 hover:bg-green-600 text-white">Completed</Badge>
            {isEditingName ? (
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <Input 
                  value={customName} 
                  onChange={(e) => setCustomName(e.target.value)}
                  className="text-[20px] font-bold h-9"
                  autoFocus
                />
                <button 
                  onClick={handleSaveName}
                  disabled={isSaving}
                  className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <h2 className="text-[24px] font-bold text-[#273240] flex items-center gap-2 group">
                {customName}
                <button 
                  onClick={() => setIsEditingName(true)}
                  className="p-1 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-slate-600"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              </h2>
            )}
          </div>
          <p className="text-[#627B87] text-[14px]">Just now • Aveiro, Portugal</p>
        </div>
        <NavLink to="/activity" className="bg-slate-100 text-[#273240] font-semibold text-[14px] px-4 py-2 rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Save & Return
        </NavLink>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2 border-[#E5E7EB] rounded-2xl bg-white shadow-sm overflow-hidden h-[400px] relative z-0">
          <MapContainer center={aveiroCenter} zoom={14} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Polyline positions={simulatedRoute} color="#707FDD" weight={5} opacity={0.7} />
            <Marker position={simulatedRoute[0]}>
              <Popup>Start Point</Popup>
            </Marker>
            <Marker position={simulatedRoute[simulatedRoute.length - 1]}>
              <Popup>End Point</Popup>
            </Marker>
          </MapContainer>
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
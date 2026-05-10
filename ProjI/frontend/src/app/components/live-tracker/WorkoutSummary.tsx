import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ArrowLeft, MapPin, Heart, TrendingUp, Flame, Route, Edit2, Check } from "lucide-react";
import { Card } from "../ui/card";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { activityApi } from "../../api";
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Component to handle map bounds automatically
function MapBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 0) {
      const bounds = L.latLngBounds(positions);
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, positions]);
  return null;
}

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
  
  // Generate a realistic loop-style route with variety
  const generateSimulatedRoute = () => {
    const points: [number, number][] = [];
    const numPoints = 120;
    const distanceKm = parseFloat(data.distance) || 2.5;

    // Aveiro Center is the fixed START and MAP CENTER
    // To avoid the sea (which is to the West/-8.65), 
    // we bias the route to stay mostly East of Aveiro.
    
    const rotation = (Math.random() - 0.5) * Math.PI * 0.5; // Limit rotation to keep it generally East-bound
    const shapeType = Math.random();
    const randomness = 0.15 + Math.random() * 0.2;

    // Scale distance to coordinate degrees
    const baseScale = 0.005 * (distanceKm / 2);
    const latScale = baseScale * (0.7 + Math.random() * 0.3);
    const lonScale = baseScale * (0.7 + Math.random() * 0.3);

    for (let i = 0; i < numPoints; i++) {
      const t = (i / numPoints) * Math.PI * 2;

      // Parametric loop that starts and ends at (0,0) relative to center
      // Using a shape that stays mostly on one side of the origin
      // x = lon, y = lat. We want x to be mostly positive (East)
      let x = (1 - Math.cos(t)) * lonScale; 
      let y = Math.sin(t) * latScale;

      // Add variety based on shapeType
      if (shapeType > 0.5) {
        y += Math.sin(2 * t) * (latScale * randomness);
      }

      // Rotate the point slightly
      const rotatedX = x * Math.cos(rotation) - y * Math.sin(rotation);
      const rotatedY = x * Math.sin(rotation) + y * Math.cos(rotation);

      // Final coordinates: always anchored to aveiroCenter
      const finalLat = aveiroCenter[0] + rotatedY;
      const finalLon = aveiroCenter[1] + rotatedX;

      points.push([finalLat, finalLon]);
    }

    // Ensure it closes perfectly at the start
    points.push(points[0]);
    return points;
  };

  const [fullRoute] = useState(generateSimulatedRoute());
  const [visibleRoute, setVisibleRoute] = useState<[number, number][]>([]);

  // Animation effect to draw the route
  useEffect(() => {
    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx <= fullRoute.length) {
        setVisibleRoute(fullRoute.slice(0, currentIdx));
        currentIdx += 2; // Speed up the animation
      } else {
        clearInterval(interval);
      }
    }, 30);
    return () => clearInterval(interval);
  }, [fullRoute]);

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
            <Polyline 
              positions={visibleRoute} 
              color="#FC5200" // Strava Orange
              weight={5} 
              opacity={0.8}
              lineJoin="round"
              lineCap="round"
            />
            {visibleRoute.length > 0 && (
              <Marker position={visibleRoute[0]}>
                <Popup>Start Point</Popup>
              </Marker>
            )}
            {visibleRoute.length === fullRoute.length && (
              <Marker position={visibleRoute[visibleRoute.length - 1]}>
                <Popup>End Point</Popup>
              </Marker>
            )}
            <MapBounds positions={fullRoute} />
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
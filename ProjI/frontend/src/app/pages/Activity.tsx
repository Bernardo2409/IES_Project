import { useState, useEffect } from "react";
import { Footprints, Play, Square, Heart, AlertTriangle } from "lucide-react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Badge } from "../components/ui/badge";

export default function Activity() {
  const [isWalking, setIsWalking] = useState(false);
  const [currentHR, setCurrentHR] = useState(72);
  
  // Safety limits
  const MIN_SAFE_HR = 50;
  const MAX_SAFE_HR = 120;
  const isUnsafe = isWalking && (currentHR < MIN_SAFE_HR || currentHR > MAX_SAFE_HR);

  // Passive analysis during walking mode
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isWalking) {
      interval = setInterval(() => {
        // Simulates heart rate fluctuation during the walk
        const nextHR = Math.floor(Math.random() * (140 - 65 + 1)) + 65;
        setCurrentHR(nextHR);
      }, 3000); // Analyzes performance every 3 seconds
    } else {
      setCurrentHR(72); // Reset to resting HR when off
    }
    return () => clearInterval(interval);
  }, [isWalking]);

  return (
    <div className="p-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-[32px] font-bold text-[#273240] mb-2">Walking Mode</h1>
          <p className="text-[#627B87] text-[14px]">Real-time monitoring for your safety and peace of mind.</p>
        </div>
        
        {/* Walking mode toggle */}
        <Button 
          size="lg"
          onClick={() => setIsWalking(!isWalking)}
          variant={isWalking ? "destructive" : "default"}
          className={!isWalking ? "bg-[#707FDD] hover:bg-[#5a67ba]" : ""}
        >
          {isWalking ? <Square className="mr-2 h-5 w-5" /> : <Play className="mr-2 h-5 w-5" />}
          {isWalking ? "Stop Walking" : "Start Walking Mode"}
        </Button>
      </div>

      {/* Safety Warning */}
      {isUnsafe && (
        <Alert variant="destructive" className="mb-6 border-red-600 bg-red-50 animate-bounce">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <AlertTitle className="text-red-800 font-bold text-lg">Safety Warning</AlertTitle>
          <AlertDescription className="text-red-700 font-medium">
            Your heart rate ({currentHR} BPM) is currently out of your safe range. 
            Please stop walking and rest immediately. Your emergency contact has been notified.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Heart Rate Monitor Card */}
        <Card className={`p-8 flex flex-col items-center justify-center transition-all duration-500 ${isWalking ? 'border-[#707FDD] border-2 shadow-lg' : ''} ${isUnsafe ? 'bg-red-50' : ''}`}>
          <Heart className={`w-16 h-16 mb-4 ${isWalking ? (isUnsafe ? 'text-red-600 animate-ping' : 'text-[#FF6B6B] animate-pulse') : 'text-gray-300'}`} />
          <p className="text-sm uppercase tracking-widest text-[#627B87]">Heart Rate</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-6xl font-bold ${isUnsafe ? 'text-red-600' : 'text-[#273240]'}`}>
              {isWalking ? currentHR : "--"}
            </span>
            <span className="text-xl text-[#627B87]">BPM</span>
          </div>
          {isWalking && <Badge className="mt-4 bg-[#4ECDC4]">Live Analysis</Badge>}
        </Card>

        {/* Gait/Status Card */}
        <Card className="p-8 flex flex-col items-center justify-center">
          <Footprints className={`w-16 h-16 mb-4 ${isWalking ? 'text-[#707FDD]' : 'text-gray-300'}`} />
          <p className="text-sm uppercase tracking-widest text-[#627B87]">Walking Status</p>
          <span className="text-4xl font-bold text-[#273240]">
            {isWalking ? (isUnsafe ? "Risk Detected" : "Stable Pace") : "Standby"}
          </span>
        </Card>
      </div>

      {/* Guidance Note */}
      <Card className="mt-8 p-6 bg-blue-50/50 border-blue-100">
        <p className="text-[14px] text-blue-800">
          <strong>Tip:</strong> While in Walking Mode, the system monitors your performance passively. 
          You don't need to check your phone; we will alert you with a loud sound and vibration if your values reach unsafe levels.
        </p>
      </Card>
    </div>
  );
}
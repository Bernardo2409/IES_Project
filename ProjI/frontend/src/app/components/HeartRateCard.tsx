import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Heart, History, AlertTriangle } from "lucide-react";
import { NavLink } from "react-router-dom";
import { motion } from "motion/react";

type HeartRateCardProps = {
  heartRate: number;
  minSafe: number;
  maxSafe: number;
};

export function HeartRateCard({ heartRate, minSafe, maxSafe }: HeartRateCardProps) {
  // Using a local constant for safety if not passed
  const MAX_SAFE_HR_CONSTANT = maxSafe || 120;
  const isUnsafe = heartRate > 0 && (heartRate < minSafe || heartRate > MAX_SAFE_HR_CONSTANT);

  return (
    <Card
      className={`p-6 border rounded-xl transition-all duration-500 h-[320px] flex flex-col justify-between group overflow-hidden relative ${
        isUnsafe 
          ? "border-[#DC2626] bg-[#FEF2F2] shadow-sm" 
          : "border-[#E5E7EB] bg-white shadow-sm"
      }`}
    >
      {/* Decorative pulse background if unsafe */}
      {isUnsafe && (
        <div className="absolute inset-0 pointer-events-none">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-red-500 rounded-full blur-3xl"
          />
        </div>
      )}

      <div className="flex justify-between items-center relative z-10">
        <p className="text-[14px] font-semibold text-[#273240]">Heart Rate</p>
        <div className={`p-3 rounded-lg transition-transform group-hover:scale-110 ${
          isUnsafe ? "bg-red-100 text-red-600" : "bg-[#4CAF82]/10 text-[#4CAF82]"
        }`}>
          {isUnsafe ? (
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          ) : (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ 
                duration: heartRate > 0 ? 60 / heartRate : 1, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
            >
              <Heart className="w-6 h-6 fill-current" />
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 py-4 relative z-10">
        <div className="flex items-baseline gap-2">
          <span className={`text-[48px] font-bold transition-colors duration-500 ${isUnsafe ? "text-red-600" : "text-[#707FDD]"}`}>
            {heartRate > 0 ? heartRate : "--"}
          </span>
          <span className="text-lg font-bold text-[#627B87]">BPM</span>
        </div>

        <div className="mt-2 text-[11px] font-bold text-[#627B87] uppercase tracking-widest bg-[#F1F3F5] px-3 py-1 rounded-full">
          Safe: {minSafe}-{MAX_SAFE_HR_CONSTANT} BPM
        </div>
      </div>

      <div className="flex justify-center relative z-10">
        <Button variant="outline" className="h-11 w-full rounded-xl border-2 font-bold hover:bg-[#F8FAFB] transition-all active:scale-95 flex gap-2" asChild>
          <NavLink to="/dashboard/history">
            <History className="w-4 h-4" />
            History
          </NavLink>
        </Button>
      </div>
    </Card>
  );
}
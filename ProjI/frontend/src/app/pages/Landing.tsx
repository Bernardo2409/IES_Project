import { useNavigate } from "react-router-dom";
import { 
  ChevronRight
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../components/ui/button";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FAFB] font-['Inter',sans-serif] overflow-x-hidden relative">
      {/* Dynamic Background Waves */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <svg className="w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <motion.path
            d="M0,1000 L0,550 Q250,450 500,550 T1000,550 L1000,1000 Z"
            fill="#4CAF82"
            fillOpacity="0.18"
            animate={{
              d: [
                "M0,1000 L0,550 Q250,450 500,550 T1000,550 L1000,1000 Z",
                "M0,1000 L0,550 Q250,650 500,550 T1000,550 L1000,1000 Z",
                "M0,1000 L0,550 Q250,450 500,550 T1000,550 L1000,1000 Z"
              ]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.path
            d="M0,1000 L0,650 Q250,750 500,650 T1000,650 L1000,1000 Z"
            fill="#98D17B"
            fillOpacity="0.15"
            animate={{
              d: [
                "M0,1000 L0,650 Q250,750 500,650 T1000,650 L1000,1000 Z",
                "M0,1000 L0,650 Q250,550 500,650 T1000,650 L1000,1000 Z",
                "M0,1000 L0,650 Q250,750 500,650 T1000,650 L1000,1000 Z"
              ]
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
          <motion.path
            d="M0,0 L0,350 Q250,450 500,350 T1000,350 L1000,0 Z"
            fill="#4CAF82"
            fillOpacity="0.12"
            animate={{
              d: [
                "M0,0 L0,350 Q250,450 500,350 T1000,350 L1000,0 Z",
                "M0,0 L0,350 Q250,250 500,350 T1000,350 L1000,0 Z",
                "M0,0 L0,350 Q250,450 500,350 T1000,350 L1000,0 Z"
              ]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
        </svg>
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/90 backdrop-blur-md z-50 border-b border-[#E0E9ED]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="EvoBlast Logo" className="w-8 h-8 object-contain" />
            <span className="text-xl font-bold text-[#1B3A4B] tracking-tight">EvoBlast</span>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              className="border-2 border-[#1B3A4B] text-[#1B3A4B] font-bold hover:bg-[#1B3A4B] hover:text-white text-sm px-5 h-10 rounded-xl transition-all hover:scale-105 active:scale-95"
              onClick={() => navigate("/login")}
            >
              Sign In
            </Button>
            <Button 
              className="bg-[#4CAF82] hover:bg-[#3d8c68] text-white px-6 h-10 rounded-xl font-black text-sm transition-all hover:scale-105 active:scale-95 shadow-md shadow-[#4CAF82]/20"
              onClick={() => navigate("/register")}
            >
              Create Account
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="min-h-[80vh] flex items-center pt-16 px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-black text-[#1B3A4B] leading-tight mb-6 tracking-tight">
              Your health, <br /><span className="text-[#4CAF82]">Evolved.</span>
            </h1>
            <p className="text-xl text-[#627B87] leading-relaxed mb-12 max-w-2xl mx-auto font-medium">
              EvoBlast transforms your biometric data into powerful insights. Monitor progress, achieve goals, and live healthier.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                className="bg-[#1B3A4B] hover:bg-[#132A37] text-white h-16 px-12 rounded-2xl text-xl font-black shadow-xl shadow-[#1B3A4B]/30 transition-all hover:scale-110 active:scale-95 flex items-center gap-2"
                onClick={() => navigate("/register")}
              >
                Let's Begin 
                <ChevronRight className="w-6 h-6" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col items-center gap-6 text-center">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-[#1B3A4B]">EvoBlast</span>
          </div>
          
          <div className="flex gap-8 text-sm font-semibold text-[#627B87]">
            <a href="#" className="hover:text-[#4CAF82] transition-colors">Help Centre</a>
            <a href="#" className="hover:text-[#4CAF82] transition-colors">Privacy</a>
            <a href="#" className="hover:text-[#4CAF82] transition-colors">Terms</a>
          </div>

          <div className="text-xs font-bold text-[#A0B4BE] uppercase tracking-widest">
            deti.ua.ies | Rights Reserved 2026
          </div>
        </div>
      </footer>
    </div>
  );
}

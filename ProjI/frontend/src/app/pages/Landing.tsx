import { useNavigate } from "react-router-dom";
import { 
  Activity, 
  Heart, 
  Zap, 
  ShieldCheck, 
  Smartphone, 
  BarChart3,
  ChevronRight,
  ArrowRight
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../components/ui/button";

export default function Landing() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Activity className="w-6 h-6 text-[#98D17B]" />,
      title: "Real-Time Monitoring",
      description: "Track your vital signs and physical activity instantly with precision."
    },
    {
      icon: <Heart className="w-6 h-6 text-[#98D17B]" />,
      title: "Cardiovascular Health",
      description: "Detailed analysis of your heart rate and blood oxygen levels (SpO2)."
    },
    {
      icon: <Zap className="w-6 h-6 text-[#98D17B]" />,
      title: "Daily Goals",
      description: "Set and achieve personalised goals for steps, calories, and activity time."
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#98D17B]" />,
      title: "Data Security",
      description: "Your health data is encrypted and protected with the highest standards."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-['Inter',sans-serif] overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-b border-[#F1F3F5]">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="EvoBlast Logo" className="w-10 h-10 object-contain" />
            <span className="text-2xl font-bold text-[#333333] tracking-tight">EvoBlast</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-semibold text-[#6C757D] hover:text-[#98D17B] transition-colors">Features</a>
            <a href="#about" className="text-sm font-semibold text-[#6C757D] hover:text-[#98D17B] transition-colors">About</a>
            <div className="h-6 w-px bg-[#E9ECEF]" />
            <Button 
              variant="ghost" 
              className="text-[#333333] font-bold hover:text-[#98D17B]"
              onClick={() => navigate("/login")}
            >
              Sign In
            </Button>
            <Button 
              className="bg-[#98D17B] hover:bg-[#86c06a] text-white px-6 rounded-xl font-bold"
              onClick={() => navigate("/register")}
            >
              Create Account
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 relative">
        <div className="absolute top-0 right-0 -z-10 opacity-20 transform translate-x-1/4 -translate-y-1/4">
          <svg width="800" height="800" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
            <circle cx="500" cy="500" r="400" fill="#98D17B" />
          </svg>
        </div>
        
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl lg:text-7xl font-bold text-[#333333] leading-[1.1] mb-8">
              Your health, <br />
              <span className="text-[#98D17B]">Evolved.</span>
            </h1>
            <p className="text-xl text-[#6C757D] leading-relaxed mb-10 max-w-xl">
              EvoBlast transforms your biometric data into powerful insights. Monitor your progress, achieve your goals, and live a healthier life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                className="bg-[#98D17B] hover:bg-[#86c06a] text-white h-16 px-10 rounded-2xl text-lg font-bold shadow-[0_10px_25px_rgba(152,209,123,0.3)]"
                onClick={() => navigate("/register")}
              >
                Get Started
                <ChevronRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="relative z-10 bg-white rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.1)] border border-[#F1F3F5] p-4 overflow-hidden">
               {/* Mockup Dashboard Preview */}
               <div className="bg-[#F8F9FA] rounded-[32px] p-6">
                  <div className="flex justify-between items-center mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#98D17B] flex items-center justify-center text-white">
                        <Activity className="w-6 h-6" />
                      </div>
                      <div className="h-4 w-32 bg-[#E9ECEF] rounded-full" />
                    </div>
                    <div className="flex gap-2">
                      <div className="w-8 h-8 rounded-lg bg-white shadow-sm border border-[#F1F3F5]" />
                      <div className="w-8 h-8 rounded-lg bg-white shadow-sm border border-[#F1F3F5]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="h-32 bg-white rounded-3xl shadow-sm border border-[#F1F3F5] p-4 flex flex-col justify-between">
                      <Heart className="text-red-500 w-5 h-5" />
                      <div className="h-3 w-1/2 bg-[#F1F3F5] rounded-full" />
                    </div>
                    <div className="h-32 bg-white rounded-3xl shadow-sm border border-[#F1F3F5] p-4 flex flex-col justify-between">
                      <Smartphone className="text-blue-500 w-5 h-5" />
                      <div className="h-3 w-2/3 bg-[#F1F3F5] rounded-full" />
                    </div>
                  </div>
                  <div className="h-40 bg-white rounded-3xl shadow-sm border border-[#F1F3F5] p-6">
                    <div className="flex items-end gap-2 h-full">
                      {[40, 70, 45, 90, 60, 80, 55].map((h, i) => (
                        <div key={i} className="flex-1 bg-[#98D17B]/20 rounded-t-lg" style={{ height: `${h}%` }}>
                          <div className="w-full bg-[#98D17B] rounded-t-lg transition-all" style={{ height: '40%' }} />
                        </div>
                      ))}
                    </div>
                  </div>
               </div>
            </div>
            {/* Floating elements */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#98D17B]/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl" />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-[#333333] mb-6">Everything you need to look after yourself</h2>
            <p className="text-[#6C757D] text-lg max-w-2xl mx-auto">
              We've developed integrated tools so you can have a complete view of your physical and mental health in one place.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -10 }}
                className="p-8 bg-white rounded-[32px] border border-[#F1F3F5] shadow-[0_10px_30px_rgba(0,0,0,0.02)] transition-all"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#98D17B]/10 flex items-center justify-center mb-6">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-[#333333] mb-4">{f.title}</h3>
                <p className="text-[#6C757D] text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto bg-[#333333] rounded-[48px] p-12 lg:p-20 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#98D17B] opacity-10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500 opacity-5 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2" />
          
          <div className="relative z-10">
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-8">Ready to start your evolution?</h2>
            <p className="text-white/60 text-lg mb-12 max-w-2xl mx-auto">
              Join thousands of people who have already transformed their lives with EvoBlast. Register today for free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                className="bg-[#98D17B] hover:bg-[#86c06a] text-white h-16 px-12 rounded-2xl text-lg font-bold"
                onClick={() => navigate("/register")}
              >
                Create Free Account
              </Button>
              <Button 
                variant="outline" 
                className="bg-transparent border-white text-white h-16 px-12 rounded-2xl text-lg font-bold hover:bg-white hover:text-[#333333] transition-all"
                onClick={() => navigate("/login")}
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-[#F1F3F5]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-3 mb-8">
              <img src="/logo.png" alt="EvoBlast Logo" className="w-8 h-8" />
              <span className="text-xl font-bold text-[#333333]">EvoBlast</span>
            </div>
            <p className="text-sm text-[#A0B4BE] leading-relaxed">
              Digital platform dedicated to the evolution of well-being and personalised health monitoring.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-[#333333] mb-6">Platform</h4>
            <ul className="space-y-4 text-sm font-semibold text-[#6C757D]">
              <li><a href="#" className="hover:text-[#98D17B]">Dashboard</a></li>
              <li><a href="#" className="hover:text-[#98D17B]">Activity</a></li>
              <li><a href="#" className="hover:text-[#98D17B]">Recap</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#333333] mb-6">Support</h4>
            <ul className="space-y-4 text-sm font-semibold text-[#6C757D]">
              <li><a href="#" className="hover:text-[#98D17B]">Help Centre</a></li>
              <li><a href="#" className="hover:text-[#98D17B]">Contacts</a></li>
              <li><a href="#" className="hover:text-[#98D17B]">Privacy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#333333] mb-6">Follow us</h4>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-[#F8F9FA] flex items-center justify-center text-[#A0B4BE] hover:bg-[#98D17B] hover:text-white transition-all cursor-pointer">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="w-10 h-10 rounded-full bg-[#F8F9FA] flex items-center justify-center text-[#A0B4BE] hover:bg-[#98D17B] hover:text-white transition-all cursor-pointer">
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-[#F1F3F5] text-center text-[12px] font-bold text-[#A0B4BE] uppercase tracking-widest">
          © 2026 EvoBlast. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

import { useState } from "react";
import { Route, Moon, Zap, Trophy, Star, Flame, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "../ui/card";

// HARDCODED DATA FOR PROTOTYPING PURPOSES ONLY (TO BE REMOVED IN THE FUTURE)
const funFacts = [
  { id: 0, title: "Marathon Machine", value: "185.2 km Ran", desc: "That's like running from Lisbon to Leiria! You crushed it this month.", icon: Route, bgIcon: Trophy, colors: "from-[#707FDD] to-[#5a6acf]" },
  { id: 1, title: "Sleeping Beauty", value: "8h 45m Record", desc: "On March 14th you had your best recovery night. Sleep is training too!", icon: Moon, bgIcon: Star, colors: "from-[#4ECDC4] to-[#3ab5ac]" },
  { id: 2, title: "Unstoppable Streak", value: "15 Days Straight", desc: "You hit your 10k steps goal for more than two weeks without missing a beat.", icon: Zap, bgIcon: Flame, colors: "from-[#FFB347] to-[#f29c29]" },
];

export function FunFactsCarousel() {
  const [activeFact, setActiveFact] = useState(0);

  const nextFact = () => setActiveFact((prev) => (prev + 1) % funFacts.length);
  const prevFact = () => setActiveFact((prev) => (prev - 1 + funFacts.length) % funFacts.length);

  const getCardStyle = (index: number) => {
    let offset = index - activeFact;
    if (offset === 2) offset = -1;
    if (offset === -2) offset = 1;

    if (offset === 0) return "translate-x-0 scale-100 opacity-100 z-30 blur-none shadow-2xl";
    if (offset === 1) return "translate-x-[20%] md:translate-x-[35%] lg:translate-x-[45%] scale-[0.85] opacity-40 z-20 blur-[3px] cursor-pointer hover:opacity-60";
    if (offset === -1) return "-translate-x-[20%] md:-translate-x-[35%] lg:-translate-x-[45%] scale-[0.85] opacity-40 z-20 blur-[3px] cursor-pointer hover:opacity-60";
  };

  return (
    <section className="relative w-full py-4 flex flex-col items-center justify-center">
      <div className="relative w-full max-w-5xl h-[180px] md:h-[200px] flex items-center justify-center perspective-1000">
        {funFacts.map((fact, index) => {
          const Icon = fact.icon;
          const BgIcon = fact.bgIcon;
          
          return (
            <Card 
              key={fact.id} onClick={() => setActiveFact(index)}
              className={`absolute w-[90%] sm:w-[80%] md:w-[700px] h-full p-6 md:p-8 border-0 rounded-2xl bg-gradient-to-br ${fact.colors} text-white transition-all duration-500 ease-out flex items-center overflow-hidden ${getCardStyle(index)}`}
            >
              <div className="relative z-10 flex items-center gap-6 md:gap-8 w-full">
                <div className="hidden sm:flex shrink-0 items-center justify-center w-20 h-20 bg-white/15 rounded-full backdrop-blur-md border border-white/20 shadow-inner">
                  <Icon className="w-10 h-10 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-5 h-5 sm:hidden text-white/80" />
                    <p className="text-[11px] md:text-[13px] font-bold text-white/80 uppercase tracking-widest">{fact.title}</p>
                  </div>
                  <h3 className="text-[28px] md:text-[36px] font-bold mb-2 leading-none">{fact.value}</h3>
                  <p className="text-[13px] md:text-[14px] text-white/90 leading-relaxed max-w-[95%]">{fact.desc}</p>
                </div>
              </div>
              <BgIcon className="absolute -bottom-10 -right-4 w-48 h-48 md:w-64 md:h-64 text-white opacity-[0.08] pointer-events-none" />
            </Card>
          );
        })}
      </div>

      <div className="flex items-center gap-6 mt-6 z-40">
        <button onClick={prevFact} className="p-2.5 rounded-full bg-white border border-[#E5E7EB] text-[#273240] hover:bg-slate-50 hover:text-[#707FDD] hover:border-[#707FDD]/50 transition-all shadow-sm flex items-center justify-center">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          {funFacts.map((_, i) => (
            <div key={i} className={`h-2 rounded-full transition-all duration-300 ${i === activeFact ? "w-8 bg-[#273240]" : "w-2 bg-slate-300"}`} />
          ))}
        </div>
        <button onClick={nextFact} className="p-2.5 rounded-full bg-white border border-[#E5E7EB] text-[#273240] hover:bg-slate-50 hover:text-[#707FDD] hover:border-[#707FDD]/50 transition-all shadow-sm flex items-center justify-center">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
}
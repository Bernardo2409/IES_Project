import { useState, useRef, useEffect } from "react";
import { 
  MessageCircle, 
  X, 
  Send, 
  Bot, 
  User,
  Minus,
  Maximize2,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";

import {getAuthenticatedUser} from "../api";

interface Message {
  id: string;
  text: string;
  sender: "bot" | "user";
  timestamp: Date;
}

export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hello! I am the EvoBlast virtual assistant. How can I help with your health journey today? \nType HELP for more information...",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [avgHeartRate, setAvgHeartRate] = useState<number>(65);
  const [avgSleep, setAvgSleep] = useState<string>("7h 00m");
  const [todaySteps, setTodaySteps] = useState<number>(0);
  const [todayCalories, setTodayCalories] = useState<number>(0);
  const [weeklyStepsGoal, setWeeklyStepsGoal] = useState<number>(70000);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchAverages = async () => {
    try {
      const { readingApi, sleepApi, getCurrentUserId } = await import("../api");
      const userId = getCurrentUserId();
      if (!userId) return;

      const user = getAuthenticatedUser();
      if (user?.weekly_steps_goal) {
        setWeeklyStepsGoal(user.weekly_steps_goal);
      }
      
      // Heart Rate Average (last 7 days)
      try {
        const hrData = await readingApi.getHistory('HEART_RATE', userId);
        if (hrData && hrData.length > 0) {
          const sum = hrData.reduce((acc: number, curr: any) => acc + Number(curr.value || 0), 0);
          setAvgHeartRate(Math.round(sum / hrData.length));
        }
      } catch (e) {
        console.error("ChatBot: Error fetching HR", e);
      }


      // Sleep Average (last 7 days)
      try {
        const sleepData = await sleepApi.getSleepByUserId(userId, 7);
        if (sleepData && sleepData.length > 0) {
          const totalMins = sleepData.reduce((acc: number, curr: any) => acc + (curr.duration_minutes || 0), 0);
          const avgMins = Math.round(totalMins / sleepData.length);
          const h = Math.floor(avgMins / 60);
          const m = avgMins % 60;
          setAvgSleep(`${h}h ${m}m`);
        }
      } catch (e) {
        console.error("ChatBot: Error fetching sleep", e);
      }

      try {
        const stepsData = await readingApi.getHistory('STEPS', userId, 2000);
        if (stepsData && stepsData.length > 0) {
          const latestSteps = Number(stepsData[0].value || 0);
          setTodaySteps(latestSteps);
          setTodayCalories(Math.round(latestSteps * 0.04));
        }
      } catch (e) {
        console.error("ChatBot: Error fetching steps", e);
      }

    } catch (err) {
      console.error("ChatBot: Error importing API", err);
    }
  };

  useEffect(() => {
    fetchAverages();
    
    // Listen for user changes or manual refresh events
    const handleRefresh = () => fetchAverages();
    const handleOpen = () => {
      setIsOpen(true);
      setIsMinimized(false);
    };

    window.addEventListener("userChanged", handleRefresh);
    window.addEventListener("readingAdded", handleRefresh); // Refresh when new data comes in
    window.addEventListener("openChatBot", handleOpen);
    
    return () => {
      window.removeEventListener("userChanged", handleRefresh);
      window.removeEventListener("readingAdded", handleRefresh);
      window.removeEventListener("openChatBot", handleOpen);
    };
  }, []);

  // Also refresh when opened to ensure fresh data
  useEffect(() => {
    if (isOpen) {
      fetchAverages();
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      text: input,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(input),
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const getBotResponse = (query: string): string => {
    const q = query.toLowerCase();
    
    if (q.includes("steps") || q.includes("step")) 
      return `You have taken ${todaySteps.toLocaleString()} steps today! Your current weekly goal is ${weeklyStepsGoal.toLocaleString()} steps. Keep it up!`;
    
    if (q.includes("sleep") || q.includes("rest"))
      return `Sleep tracking shows you averaged ${avgSleep} per night this week. Try to keep a regular schedule to improve your recovery.`;
    
    if (q.includes("heart") || q.includes("bpm"))
      return `Your average heart rate is ${avgHeartRate} BPM. During exercise, avoid exceeding 160 BPM.`;
      
    if (q.includes("workout") || q.includes("activity") || q.includes("training") || q.includes("run"))
      return "You can start a new live workout from the Activity page. Make sure to end it when you're done to save the report!";
      
    if (q.includes("achievement") || q.includes("medal") || q.includes("trophy") || q.includes("reward"))
      return "Check your Recap page to view your unlocked achievements! Keep hitting your goals to unlock Diamond tier badges.";
      
    if (q.includes("calorie") || q.includes("burn"))
      return `You have burned approximately ${todayCalories.toLocaleString()} kcal today. Check the Monthly Recap for your total weekly burn!`;
      
    if (q.includes("emergency") || q.includes("alert") || q.includes("contact"))
      return "If your heart rate goes outside safe thresholds, EvoBlast automatically triggers an email alert to your designated emergency contacts.";
      
    if (q.includes("profile") || q.includes("settings") || q.includes("account"))
      return "You can update your personal details, baseline metrics, and emergency contacts in the Profile tab.";
      
    if (q.includes("hello") || q.includes("hi") || q.includes("hey") || q.includes("greetings"))
      return "Hello! I'm your EvoBlast assistant. I can help with information about your workouts, sleep, nutrition, or health metrics.";
      
    if (q.includes("help") || q.includes("options") || q.includes("menu"))
      return "Available keywords:\n- steps\n- sleep\n- heart\n- workout\n- achievements\n- calories\n- emergency\n- profile";
      
    return "I'm not sure about that. Try asking about:\nsteps, sleep, heart, workout, achievements, calories, or emergency.";
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && !isMinimized && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[380px] h-[520px] bg-white rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-[#F1F3F5] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#98D17B] p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">EvoBot</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    <span className="text-[10px] font-medium opacity-90">Always Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsMinimized(true)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F8F9FA]/50">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`flex gap-2 max-w-[80%] ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.sender === "user" ? "bg-[#333333]" : "bg-[#98D17B]"
                    }`}>
                      {msg.sender === "user" ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm ${
                      msg.sender === "user" 
                        ? "bg-[#333333] text-white rounded-tr-none" 
                        : "bg-white text-[#333333] border border-[#E9ECEF] rounded-tl-none shadow-sm"
                    }`}>
                      <div className="whitespace-pre-wrap">
                        {msg.text}
                      </div>
                      <div className={`text-[10px] mt-1 opacity-50 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                        {msg.timestamp.toLocaleTimeString("en-GB", { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-2 items-center bg-white border border-[#E9ECEF] p-3 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-[#98D17B] rounded-full animate-bounce" />
                      <div className="w-1.5 h-1.5 bg-[#98D17B] rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1.5 h-1.5 bg-[#98D17B] rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-[#F1F3F5] flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 bg-[#F8F9FA] border border-[#E9ECEF] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[#98D17B] transition-colors"
              />
              <Button 
                type="submit"
                size="icon"
                className="bg-[#98D17B] hover:bg-[#86c06a] rounded-xl shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toggle Button */}
      <div className="flex flex-col items-end gap-3">
        {isMinimized && isOpen && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setIsMinimized(false)}
            className="bg-white border border-[#E9ECEF] px-4 py-2 rounded-full shadow-lg text-sm font-semibold text-[#333333] flex items-center gap-2 hover:bg-[#F8F9FA] transition-all"
          >
            <Maximize2 className="w-4 h-4 text-[#98D17B]" />
            EvoBot Minimized
          </motion.button>
        )}
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            setIsOpen(!isOpen);
            setIsMinimized(false);
          }}
          className={`w-14 h-14 rounded-full shadow-[0_10px_30px_rgba(152,209,123,0.4)] flex items-center justify-center transition-all duration-300 ${
            isOpen ? "bg-[#333333]" : "bg-[#98D17B]"
          }`}
        >
          {isOpen ? <X className="text-white w-6 h-6" /> : (
            <div className="relative">
              <MessageCircle className="text-white w-6 h-6" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-[#98D17B] rounded-full" />
            </div>
          )}
        </motion.button>
      </div>
    </div>
  );
}

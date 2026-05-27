import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import NavigationSidebar from "../components/NavigationSidebar";
import Navbar from "../components/Navbar";
import ChatBot from "../components/ChatBot";
import { HeartRateEmergencyAlert } from "../components/dashboard/HeartRateEmergencyAlert";
import { userApi, getCurrentUserId, authApi, readingApi, User } from "../api";
import { Toaster } from "sonner";

export default function Root() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentHeartRate, setCurrentHeartRate] = useState<number>(0);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const userId = getCurrentUserId();

  useEffect(() => {
    const validate = async () => {
      await authApi.validateSession();
    };
    validate();

    if (userId) {
      // Load user profile once so root alert thresholds match the persisted user settings.
      userApi.getUserById(userId)
        .then((user) => {
          if (user) setUserProfile(user);
        })
        .catch((error) => {
          console.error("Failed to load user profile for root alert thresholds:", error);
        });

      // Send initial heartbeat
      userApi.sendHeartbeat(userId);

      // Send heartbeat every 20 seconds while site is open
      const heartbeatInterval = setInterval(() => {
        userApi.sendHeartbeat(userId);
      }, 20000);

      // Health Monitoring Polling (Global)
      const monitorHealth = async () => {
        try {
          const hrData = await readingApi.getHistory('HEART_RATE', userId);
          if (hrData && hrData.length > 0) {
            setCurrentHeartRate(hrData[0].value);
          }
        } catch (error) {
          console.error("Global HR Monitor Error:", error);
        }
      };

      monitorHealth();
      const healthInterval = setInterval(monitorHealth, 5000); // Poll every 5s for global alerts

      return () => {
        clearInterval(heartbeatInterval);
        clearInterval(healthInterval);
      };
    }
  }, [userId]);

  const MIN_SAFE_HR = userProfile?.heart_rate_min ?? 50;
  const MAX_SAFE_HR = userProfile?.heart_rate_max ?? 120;
  const isUnsafe = currentHeartRate > 0 && (currentHeartRate < MIN_SAFE_HR || currentHeartRate > MAX_SAFE_HR);

  return (
    <div className="flex h-screen w-screen overflow-hidden font-['Inter',sans-serif]">
      <div 
        className={`${sidebarOpen ? 'w-[240px]' : 'w-16'} shrink-0 transition-all duration-300`}
      >
        <NavigationSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      </div>
      <div className="flex-1 overflow-auto bg-white flex flex-col relative">
        <Toaster richColors closeButton position="top-right" />
        <Navbar />
        
        {isUnsafe && (
          <HeartRateEmergencyAlert 
            minSafe={MIN_SAFE_HR} 
            maxSafe={MAX_SAFE_HR} 
            currentValue={currentHeartRate}
          />
        )}

        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
        <ChatBot />
      </div>
    </div>
  );
}
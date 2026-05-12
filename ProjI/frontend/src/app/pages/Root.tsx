import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import NavigationSidebar from "../components/NavigationSidebar";
import Navbar from "../components/Navbar";
import ChatBot from "../components/ChatBot";
import { userApi, getCurrentUserId, authApi } from "../api";

export default function Root() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    // Validate session on mount
    const validate = async () => {
      await authApi.validateSession();
    };
    validate();

    const userId = getCurrentUserId();
    // Send initial heartbeat
    userApi.sendHeartbeat(userId);

    // Send heartbeat every 20 seconds while site is open
    const interval = setInterval(() => {
      userApi.sendHeartbeat(userId);
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <div 
        className={`${sidebarOpen ? 'w-[240px]' : 'w-16'} shrink-0 transition-all duration-300`}
      >
        <NavigationSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      </div>
      <div className="flex-1 overflow-auto bg-white flex flex-col relative">
        <Navbar />
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
        <ChatBot />
      </div>
    </div>
  );
}
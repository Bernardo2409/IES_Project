import { Outlet } from "react-router-dom";
import { useState } from "react";
import NavigationSidebar from "../components/NavigationSidebar";
import Navbar from "../components/Navbar";

export default function Root() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <div 
        className={`${sidebarOpen ? 'w-[240px]' : 'w-16'} shrink-0 transition-all duration-300`}
      >
        <NavigationSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      </div>
      <div className="flex-1 overflow-auto bg-white flex flex-col">
        <Navbar />
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
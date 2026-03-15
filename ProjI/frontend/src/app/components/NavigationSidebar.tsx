import { NavLink } from "react-router";
import { BarChart3, Activity, FileText, Moon, HelpCircle, Settings, Menu } from "lucide-react";

const menuItems = [
  { path: "/", label: "Dashboard", icon: BarChart3 },
  { path: "/activity", label: "Activity", icon: Activity },
  { path: "/recap", label: "Recap", icon: FileText },
  { path: "/sleep", label: "Sleep", icon: Moon },
];

const otherItems = [
  { path: "/help", label: "Help", icon: HelpCircle },
];

interface NavigationSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export default function NavigationSidebar({ isOpen, onToggle }: NavigationSidebarProps) {
  if (!isOpen) {
    return (
      <div className="relative h-full w-16 bg-[#E5E7EB] flex flex-col items-center pt-5">
        <button
          onClick={onToggle}
          className="w-10 h-10 flex items-center justify-center hover:bg-[#D1D5DB] rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5 text-[#627B87]" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative size-full bg-[#f1f2f7]" data-name="Sidebar">
      {/* Menu Toggle Button */}
      <div className="absolute top-5 right-4 z-10">
        <button
          onClick={onToggle}
          className="w-8 h-8 flex items-center justify-center hover:bg-[#E5E7EB] rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5 text-[#627B87]" />
        </button>
      </div>

      {/* Logo */}
      <div className="px-6 pt-5 pb-8">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-[#5A67BA] rounded-full flex items-center justify-center">
            <span className="text-white text-[11px] font-bold">G</span>
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="px-6">
        <p className="text-[11px] text-[#082431] opacity-50 tracking-[1px] mb-4 font-['Poppins',sans-serif]">MENU</p>
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-[#707FDD]/10 text-[#5a6acf]"
                    : "text-[#273240] opacity-60 hover:opacity-100 hover:bg-[#707FDD]/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`w-[18px] h-[18px] ${isActive ? "text-[#707FDD]" : "text-[#A6ABC8]"}`} />
                  <span className={`text-[12px] tracking-[0.5px] font-['Poppins',sans-serif] ${isActive ? "font-medium" : ""}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Others Section */}
      <div className="px-6 mt-8">
        <p className="text-[11px] text-[#082431] opacity-50 tracking-[1px] mb-4 font-['Poppins',sans-serif]">OTHERS</p>
        <nav className="space-y-2">
          {otherItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-[#707FDD]/10 text-[#5a6acf]"
                    : "text-[#273240] opacity-60 hover:opacity-100 hover:bg-[#707FDD]/5"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`w-[18px] h-[18px] ${isActive ? "text-[#707FDD]" : "text-[#A6ABC8]"}`} />
                  <span className={`text-[12px] tracking-[0.5px] font-['Poppins',sans-serif] ${isActive ? "font-medium" : ""}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Settings at bottom */}
      <div className="absolute bottom-8 left-6 right-6">
        <button className="flex items-center gap-3 px-5 py-3 rounded-lg text-[#627B87] opacity-60 hover:opacity-100 hover:bg-[#707FDD]/5 transition-all w-full">
          <Settings className="w-[18px] h-[18px]" />
          <span className="text-[12px] tracking-[0.5px] font-['Poppins',sans-serif]">Settings</span>
        </button>
      </div>
    </div>
  );
}
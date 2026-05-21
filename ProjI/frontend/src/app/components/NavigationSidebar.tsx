import { NavLink } from "react-router-dom";
import { BarChart3, Activity, FileText, Moon, HelpCircle, Settings, Menu, ShieldCheck, History } from "lucide-react";
import { authApi } from "../api";

const menuItems = [
  { path: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { path: "/dashboard/activity", label: "Activity", icon: Activity },
  { path: "/dashboard/recap", label: "Recap", icon: FileText },
  { path: "/dashboard/sleep", label: "Sleep", icon: Moon },
];

const otherItems = [
  { path: "/dashboard/help", label: "Help", icon: HelpCircle },
  { path: "/dashboard/admin/users", label: "Admin Users", icon: ShieldCheck },
  { path: "/dashboard/admin/logs", label: "Audit Logs", icon: History },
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

      
      <div className="px-6 pt-5 pb-8">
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
          {otherItems
            .filter(item => {
              if (item.path.startsWith("/dashboard/admin")) {
                return authApi.getRoles().includes("admin");
              }
              return true;
            })
            .map((item) => (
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
    </div>
  );
}
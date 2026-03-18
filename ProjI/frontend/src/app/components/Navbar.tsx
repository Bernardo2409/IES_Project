import { Bell, ChevronDown, Settings as SettingsIcon } from "lucide-react";
import { Button } from "./ui/button";
import { NavLink } from "react-router";

export default function Navbar() {
  return (
    <div className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#5A67BA] rounded-full flex items-center justify-center">
          <span className="text-white text-[14px] font-bold">E</span>
        </div>
        <span className="text-[16px] font-semibold text-[#273240]">Evo Blast</span>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" asChild>
          <NavLink to="/history" className="text-[#273240] hover:text-[#1f2a40]">
            Heart Rate History
          </NavLink>
        </Button>

        <Button variant="ghost" size="icon" className="relative hover:bg-[#F1F2F7]">
          <Bell className="w-5 h-5 text-[#627B87]" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#FF6B6B] rounded-full"></span>
        </Button>

        <Button variant="ghost" size="icon" className="hover:bg-[#F1F2F7]">
          <SettingsIcon className="w-5 h-5 text-[#627B87]" />
        </Button>

        <div className="flex items-center gap-2 ml-2">
          <button
            type="button"
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F1F2F7] transition-colors"
          >
            <div className="w-9 h-9 bg-[#FFB347] rounded-full flex items-center justify-center">
              <span className="text-white text-[14px] font-semibold">AS</span>
            </div>
            <div className="hidden md:block text-left">
              <p className="text-[14px] font-medium text-[#273240]">Arthur Soares</p>
              <p className="text-[11px] text-[#627B87]">Admin</p>
            </div>
            <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
          </button>
        </div>
      </div>
    </div>
  );
}
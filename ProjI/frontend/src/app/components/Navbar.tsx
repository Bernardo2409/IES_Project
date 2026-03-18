import { Bell, ChevronDown, Settings as SettingsIcon } from "lucide-react";
import { Button } from "./ui/button";

export default function Navbar() {
  return (
    <div className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#5A67BA] rounded-full flex items-center justify-center">
          <span className="text-white text-[14px] font-bold">E</span>
        </div>
        <span className="text-[16px] font-semibold text-[#273240]">Evo Blast</span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[#F1F2F7] transition-colors"
        >
          <div className="w-6 h-6 bg-[#FFB347] rounded-full flex items-center justify-center">
            <span className="text-white text-[11px] font-semibold">AS</span>
          </div>
          <span className="text-[14px] font-medium text-[#273240] hidden sm:block">Arthur Soares</span>
          <ChevronDown className="w-4 h-4 text-[#9CA3AF]" />
        </button>

        <Button variant="ghost" size="icon" className="relative hover:bg-[#F1F2F7]">
          <Bell className="w-4.5 h-4.5 text-[#627B87]" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-[#FF6B6B] rounded-full"></span>
        </Button>

        <Button variant="ghost" size="icon" className="hover:bg-[#F1F2F7]">
          <SettingsIcon className="w-4.5 h-4.5 text-[#627B87]" />
        </Button>
      </div>
    </div>
  );
}
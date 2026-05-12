import { Bell, ChevronDown, Settings as SettingsIcon, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { authApi, getAuthenticatedUser, User } from "../api";

export default function Navbar() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load the authenticated user from localStorage (set during login)
  const loadUser = () => {
    const user = getAuthenticatedUser();
    setCurrentUser(user);
  };

  useEffect(() => {
    loadUser();

    // Re-load when the user changes (e.g. after login)
    window.addEventListener("userChanged", loadUser);
    return () => window.removeEventListener("userChanged", loadUser);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = currentUser
    ? `${currentUser.firstName?.charAt(0) || ""}${currentUser.lastName?.charAt(0) || ""}`.toUpperCase() || "?"
    : "?";

  return (
    <div className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 sticky top-0 z-50">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#5A67BA] rounded-full flex items-center justify-center">
          <span className="text-white text-[14px] font-bold">E</span>
        </div>
        <span className="text-[16px] font-semibold text-[#273240]">Evo Blast</span>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative hover:bg-[#F1F2F7]">
          <Bell className="w-5 h-5 text-[#627B87]" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#FF6B6B] rounded-full"></span>
        </Button>

        {/* Settings */}
        <Button variant="ghost" size="icon" className="hover:bg-[#F1F2F7]">
          <SettingsIcon className="w-5 h-5 text-[#627B87]" />
        </Button>

        {/* User avatar + dropdown */}
        <div className="relative ml-2 pl-3 border-l border-[#F1F2F7]" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-[#F1F2F7] transition-colors"
          >
            {/* Avatar with initials */}
            <div className="w-9 h-9 bg-gradient-to-br from-[#5A67BA] to-[#4CAF82] rounded-full flex items-center justify-center shadow-sm">
              <span className="text-white text-sm font-bold">{initials}</span>
            </div>

            <div className="hidden md:block text-left">
              <p className="text-[14px] font-semibold text-[#273240] leading-tight">
                {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Loading..."}
              </p>
              <p className="text-[11px] text-[#627B87]">
                {currentUser ? currentUser.email : ""}
              </p>
            </div>

            <ChevronDown
              className={`w-4 h-4 text-[#9CA3AF] transition-transform duration-200 ${showDropdown ? "rotate-180" : ""}`}
            />
          </button>

          {/* Dropdown */}
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E5E7EB] rounded-xl shadow-xl py-2 z-[70]">
              {/* User info header */}
              <div className="px-4 py-3 border-b border-[#F1F2F7]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-[#5A67BA] to-[#4CAF82] rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-bold">{initials}</span>
                  </div>
                  <div>
                    <p className="text-[14px] font-semibold text-[#273240]">
                      {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "—"}
                    </p>
                    <p className="text-[12px] text-[#627B87]">
                      {currentUser?.email ?? ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div className="py-1">
                <Link to="/profile" onClick={() => setIsProfileOpen(false)} className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] text-[#273240] hover:bg-[#F1F2F7] transition-colors">
                  <UserIcon className="w-4 h-4 text-[#627B87]" />
                  My Profile
                </Link>
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] text-[#273240] hover:bg-[#F1F2F7] transition-colors">
                  <SettingsIcon className="w-4 h-4 text-[#627B87]" />
                  Settings
                </button>
              </div>

              {/* Logout */}
              <div className="border-t border-[#F1F2F7] pt-1">
                <button
                  onClick={() => authApi.logout()}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] text-red-500 hover:bg-red-50 transition-colors font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
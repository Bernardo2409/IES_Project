import { Bell, ChevronDown, LogOut, User as UserIcon, Mail, Heart, Clock } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { authApi, getAuthenticatedUser, User } from "../api";

export default function Navbar() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);

  const loadUser = () => {
    const user = getAuthenticatedUser();
    setCurrentUser(user);
  };

  const loadNotifications = () => {
    try {
      const history = JSON.parse(localStorage.getItem("notification_history") || "[]");
      setNotifications(Array.isArray(history) ? history : []);
    } catch {
      setNotifications([]);
    }
  };

  useEffect(() => {
    loadUser();
    loadNotifications();

    window.addEventListener("userChanged", loadUser);
    window.addEventListener("notificationsUpdated", loadNotifications);
    return () => {
      window.removeEventListener("userChanged", loadUser);
      window.removeEventListener("notificationsUpdated", loadNotifications);
    };
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = currentUser
    ? `${currentUser.firstName?.charAt(0) || ""}${currentUser.lastName?.charAt(0) || ""}`.toUpperCase() || "?"
    : "?";

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `${day}/${month} ${time}`;
  };

  return (
    <div className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 sticky top-0 z-50">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <img src="/logo.png" alt="EvoBlast Logo" className="w-8 h-8 object-contain" />
        <span className="text-[16px] font-semibold text-[#273240]">Evo Blast</span>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <Button 
            variant="ghost" 
            size="icon" 
            className="relative hover:bg-[#F1F2F7]"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="w-5 h-5 text-[#627B87]" />
            {notifications.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#FF6B6B] rounded-full"></span>
            )}
          </Button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E5E7EB] rounded-xl shadow-xl py-2 z-[70] overflow-hidden">
              <div className="px-4 py-2 border-b border-[#F1F2F7] flex justify-between items-center bg-[#F8FAFB]">
                <span className="text-sm font-bold text-[#1B3A4B]">System Alerts</span>
                <span className="text-[10px] text-[#627B87] uppercase font-semibold tracking-wider">Email History</span>
              </div>

              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-[#627B87] text-sm italic">
                    No emergency alerts sent yet.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div key={notif.id} className="px-4 py-4 border-b border-[#F1F5F7] last:border-0 hover:bg-[#F8FAFB] transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-red-50 rounded-full">
                          <Mail className="w-4 h-4 text-red-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-[13px] font-bold text-[#1B3A4B] leading-tight">
                            Emergency Email Sent
                          </p>
                          <p className="text-[12px] text-[#627B87] mt-1">
                            To: <span className="text-[#1B3A4B] font-medium">{notif.recipientName}</span>
                          </p>
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-1 text-[11px] text-red-500 font-semibold">
                              <Heart className="w-3 h-3" />
                              {notif.heartRate} BPM
                            </div>
                            <div className="flex items-center gap-1 text-[11px] text-[#A0B4BE]">
                              <Clock className="w-3 h-3" />
                              {formatTime(notif.timestamp)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 0 && (
                <div className="px-4 py-2 bg-[#F8FAFB] border-t border-[#F1F2F7]">
                  <button 
                    onClick={() => { localStorage.removeItem("notification_history"); loadNotifications(); }}
                    className="text-[11px] text-[#627B87] hover:text-red-500 font-medium transition-colors"
                  >
                    Clear history
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User avatar + dropdown */}
        <div className="relative ml-2 pl-3 border-l border-[#F1F2F7]" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-[#F1F2F7] transition-colors"
          >
            {/* Avatar */}
            {currentUser?.avatar_url ? (
              <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#E0E9ED] bg-[#F8FAFB]">
                <img src={currentUser.avatar_url} alt="User Avatar" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-9 h-9 bg-gradient-to-br from-[#5A67BA] to-[#4CAF82] rounded-full flex items-center justify-center shadow-sm">
                <span className="text-white text-sm font-bold">{initials}</span>
              </div>
            )}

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
                  {currentUser?.avatar_url ? (
                    <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#E0E9ED] bg-[#F8FAFB] shrink-0">
                      <img src={currentUser.avatar_url} alt="User Avatar" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-br from-[#5A67BA] to-[#4CAF82] rounded-full flex items-center justify-center shrink-0">
                      <span className="text-white text-sm font-bold">{initials}</span>
                    </div>
                  )}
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
                <Link to="/dashboard/profile" onClick={() => setShowDropdown(false)} className="w-full flex items-center gap-3 px-4 py-2.5 text-[14px] text-[#273240] hover:bg-[#F1F2F7] transition-colors">
                  <UserIcon className="w-4 h-4 text-[#627B87]" />
                  My Profile
                </Link>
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
import { Bell, ChevronDown, Settings as SettingsIcon, Users, User as UserIcon } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { userApi, getCurrentUserId, setCurrentUserId, User } from "../api";

export default function Navbar() {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showUserSelector, setShowUserSelector] = useState(false);

  const fetchUsers = async () => {
    try {
      console.log("Navbar: Starting user fetch...");
      const data = await userApi.getAllUsers();
      console.log("Navbar: Users received:", data);
      setUsers(data);
      
      const currentId = getCurrentUserId();
      const current = data.find(u => u.id === currentId);
      if (current) {
        setCurrentUser(current);
      } else if (data.length > 0) {
        const firstUser = data[0];
        setCurrentUserId(firstUser.id);
        setCurrentUser(firstUser);
      }
    } catch (error) {
      console.error("Navbar: Error loading users:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
    
    const handleUserChange = () => {
      const currentId = getCurrentUserId();
      const current = users.find(u => u.id === currentId);
      if (current) setCurrentUser(current);
    };

    window.addEventListener("userChanged", handleUserChange);
    return () => window.removeEventListener("userChanged", handleUserChange);
  }, [users.length]);

  const handleSelectUser = (user: User) => {
    setCurrentUserId(user.id);
    setCurrentUser(user);
    setShowUserSelector(false);
    window.location.reload();
  };

  return (
    <div className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#5A67BA] rounded-full flex items-center justify-center">
          <span className="text-white text-[14px] font-bold">E</span>
        </div>
        <span className="text-[16px] font-semibold text-[#273240]">Evo Blast</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowUserSelector(!showUserSelector)}
            className={`flex items-center gap-2 hover:bg-[#F1F2F7] ${showUserSelector ? 'bg-[#F1F2F7]' : ''}`}
          >
            <Users className="w-5 h-5 text-[#627B87]" />
            <span className="hidden sm:inline text-[13px] text-[#627B87]">Switch User</span>
          </Button>

          {showUserSelector && (
            <div className="absolute left-0 mt-2 w-64 bg-white border border-[#E5E7EB] rounded-lg shadow-xl py-2 z-[70]">
              <div className="px-4 py-2 border-b border-[#F1F2F7] mb-1">
                <p className="text-[12px] font-bold text-[#9CA3AF] uppercase">User List</p>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {users.length > 0 ? (
                  users.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => handleSelectUser(user)}
                      className={`w-full text-left px-4 py-3 text-[14px] hover:bg-[#F1F2F7] flex items-center gap-3 transition-colors ${
                        currentUser?.id === user.id ? 'bg-[#F1F2F7] border-l-4 border-[#5A67BA]' : ''
                      }`}
                    >
                      <div className="w-8 h-8 bg-[#E5E7EB] rounded-full flex items-center justify-center flex-shrink-0">
                        <UserIcon className="w-4 h-4 text-[#627B87]" />
                      </div>
                      <div className="flex flex-col">
                        <span className={`font-medium ${currentUser?.id === user.id ? 'text-[#5A67BA]' : 'text-[#273240]'}`}>
                          {user.firstName} {user.lastName}
                        </span>
                        <span className="text-[11px] text-[#9CA3AF]">ID: {user.id} | {user.email}</span>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-4 text-center">
                    <p className="text-[13px] text-[#627B87]">No users in DB.</p>
                    <p className="text-[11px] text-[#9CA3AF] mt-1">Create users via Postman to see them here.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <Button variant="ghost" size="icon" className="relative hover:bg-[#F1F2F7]">
          <Bell className="w-5 h-5 text-[#627B87]" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-[#FF6B6B] rounded-full"></span>
        </Button>

        <Button variant="ghost" size="icon" className="hover:bg-[#F1F2F7]">
          <SettingsIcon className="w-5 h-5 text-[#627B87]" />
        </Button>

        <div className="flex items-center gap-2 ml-2 pl-3 border-l border-[#F1F2F7]">
          <div className="w-9 h-9 bg-[#FFB347] rounded-full flex items-center justify-center overflow-hidden">
            <UserIcon className="text-white w-5 h-5" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-[14px] font-semibold text-[#273240]">
              {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "No User Selected"}
            </p>
            <p className="text-[11px] text-[#627B87]">
              {currentUser ? `Active (ID: ${currentUser.id})` : "Please select a user"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
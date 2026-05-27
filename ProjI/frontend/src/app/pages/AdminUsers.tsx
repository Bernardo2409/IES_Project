import { useState, useEffect } from "react";
import { userApi, User } from "../api";
import { 
  Users, 
  Mail, 
  Calendar, 
  Activity, 
  ShieldCheck, 
  Search,
  ArrowRight,
  Trash2
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const fetchUsers = async () => {
    try {
      const data = await userApi.getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    
    const interval = setInterval(fetchUsers, 10000); // Refresh list every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleDeleteUser = async (id: number) => {
    try {
      const success = await userApi.deleteUser(id);
      if (success) {
        setUsers(users.filter(u => u.id !== id));
      } else {
        alert("Failed to delete user. Make sure you have admin permissions.");
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const isUserOnline = (lastActiveAt?: string) => {
    if (!lastActiveAt) return false;
    const lastActive = new Date(lastActiveAt).getTime();
    const now = new Date().getTime();
    // Rigorous check: online if active in the last 2 minutes (120000 ms)
    return (now - lastActive) < 120000;
  };

  const filteredUsers = users.filter(user => 
    user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 bg-white min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-6 h-6 text-[#4CAF82]" />
            <h1 className="text-[32px] font-bold text-[#1B3A4B]">User Administration</h1>
          </div>
          <p className="text-[#627B87] text-[14px]">
            Manage and monitor all registered users in the EvoBlast platform.
          </p>
        </div>
        
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B4BE]" />
          <Input 
            placeholder="Search users..." 
            className="pl-10 py-5 rounded-xl border-[#E0E9ED]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading && users.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4CAF82]"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => {
              const online = isUserOnline(user.lastActiveAt);
              return (
                <Card key={user.id} className="p-6 border-[#E0E9ED] hover:border-[#4CAF82]/50 transition-all hover:shadow-md group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-full bg-[#1B3A4B]/5 flex items-center justify-center text-[#1B3A4B] font-bold text-lg">
                      {user.firstName[0]}{user.lastName[0]}
                    </div>
                    <Badge variant="secondary" className="bg-[#4CAF82]/10 text-[#4CAF82] border-none">
                      ID: {user.id}
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#1B3A4B] group-hover:text-[#4CAF82] transition-colors">
                        {user.firstName} {user.lastName}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-[#627B87]">
                      <Mail className="w-4 h-4" />
                      {user.email}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-[#627B87]">
                      <Calendar className="w-4 h-4" />
                      Born: {user.birthDate || "N/A"}
                    </div>

                    <div className="pt-4 border-t border-[#F1F5F7] mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-2 h-2 rounded-full ${online ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                        <span className="text-xs font-medium text-[#627B87]">
                          {online ? 'Online' : 'Offline'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <button className="p-2 text-[#627B87] hover:text-red-500 transition-colors" title="Delete Account">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete User Account?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {user.firstName}'s account? This action cannot be undone and all associated data will be removed.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(user.id)} className="bg-red-500 hover:bg-red-600">
                                Delete Account
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>

                        <button 
                          onClick={() => navigate(`/dashboard/admin/users/${user.id}`)}
                          className="text-xs font-bold text-[#1B3A4B] flex items-center gap-1 hover:gap-2 transition-all"
                        >
                          VIEW PROFILE <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center bg-[#F8FAFB] rounded-2xl border-2 border-dashed border-[#E0E9ED]">
              <Users className="w-12 h-12 text-[#A0B4BE] mx-auto mb-3" />
              <p className="text-[#1B3A4B] font-semibold">No users found</p>
              <p className="text-[#627B87] text-sm">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 bg-[#1B3A4B] rounded-2xl p-6 text-white flex items-center justify-between overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-xl font-bold mb-1">System Statistics</h2>
          <p className="text-[#A0B4BE] text-sm">Total registered users: {users.length}</p>
        </div>
        <Users className="absolute right-[-20px] top-[-20px] w-32 h-32 text-white/5 rotate-12" />
      </div>
    </div>
  );
}

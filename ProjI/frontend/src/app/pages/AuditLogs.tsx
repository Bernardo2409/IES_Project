import { useState, useEffect } from "react";
import { adminApi, AuditLog } from "../api";
import { 
  History, 
  Search,
  Filter,
  User as UserIcon,
  AlertTriangle,
  Mail,
  RefreshCw,
  Clock
} from "lucide-react";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAction, setFilterAction] = useState<string>("ALL");

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const data = await adminApi.getAuditLogs();
      setLogs(data);
    } catch (error) {
      console.error("Failed to fetch audit logs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm("Are you sure you want to clear the entire audit log history? This cannot be undone.")) {
      const success = await adminApi.clearAuditLogs();
      if (success) {
        setLogs([]);
      } else {
        alert("Failed to clear audit logs.");
      }
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const getActionBadgeColor = (action: string) => {
    if (action.includes("USER")) return "bg-blue-100 text-blue-700";
    if (action.includes("ALERT")) return "bg-red-100 text-red-700";
    if (action.includes("NOTIFICATION")) return "bg-yellow-100 text-yellow-700";
    if (action.includes("EMERGENCY")) return "bg-purple-100 text-purple-700";
    return "bg-slate-100 text-slate-700";
  };

  const getActionIcon = (action: string) => {
    if (action.includes("USER")) return <UserIcon className="w-4 h-4" />;
    if (action.includes("ALERT")) return <AlertTriangle className="w-4 h-4" />;
    if (action.includes("NOTIFICATION")) return <Mail className="w-4 h-4" />;
    return <History className="w-4 h-4" />;
  };

  const filteredLogs = logs.filter(log => {
    // Show Profile and Emergency Contact updates (including added/deleted)
    const relevantActions = [
      "USER_PROFILE_UPDATED", 
      "EMERGENCY_CONTACT_UPDATED",
      "EMERGENCY_CONTACT_ADDED",
      "EMERGENCY_CONTACT_DELETED"
    ];
    const isRelevantAction = relevantActions.includes(log.action);
    if (!isRelevantAction) return false;

    const matchesSearch = 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performed_by.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  return (
    <div className="p-8 bg-white min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <History className="w-6 h-6 text-[#4CAF82]" />
            <h1 className="text-[32px] font-bold text-[#1B3A4B]">Audit Logs</h1>
          </div>
          <p className="text-[#627B87] text-[14px]">
            Track profile updates and emergency contact changes.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B4BE]" />
            <Input 
              placeholder="Search logs..." 
              className="pl-10 py-5 rounded-xl border-[#E0E9ED]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <button 
            onClick={fetchLogs}
            className="p-3 rounded-xl border border-[#E0E9ED] hover:bg-[#F8FAFB] transition-colors"
            title="Refresh logs"
          >
            <RefreshCw className={`w-5 h-5 text-[#1B3A4B] ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button 
            onClick={handleClearHistory}
            className="px-4 py-2 rounded-xl bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 transition-colors text-sm font-bold flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            Clear History
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {isLoading && logs.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4CAF82]"></div>
          </div>
        ) : filteredLogs.length > 0 ? (
          filteredLogs.map((log) => (
            <Card key={log.id} className="p-5 border-[#E0E9ED] hover:border-[#4CAF82]/30 transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-xl ${getActionBadgeColor(log.action)} flex-shrink-0`}>
                    {getActionIcon(log.action)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-bold text-[#1B3A4B]">{log.action.replace(/_/g, ' ')}</span>
                      <Badge variant="outline" className="text-[10px] border-[#E0E9ED] text-[#627B87]">
                        ID: {log.id}
                      </Badge>
                    </div>
                    <div className="bg-[#F8FAFB] p-3 rounded-lg border border-[#E0E9ED] my-3">
                      <p className="text-[#1B3A4B] text-sm font-medium leading-relaxed">
                        {log.details}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div className="flex items-center gap-1.5 text-[#1B3A4B] font-medium">
                        <UserIcon className="w-3 h-3" />
                        {log.performed_by}
                      </div>
                      <div className="flex items-center gap-1.5 text-[#A0B4BE]">
                        <Clock className="w-3 h-3" />
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
                
                {log.entity_id && (
                  <div className="bg-[#F8FAFB] px-4 py-2 rounded-lg border border-[#E0E9ED] text-center md:min-w-[120px]">
                    <span className="block text-[10px] text-[#A0B4BE] uppercase font-bold tracking-wider">Entity ID</span>
                    <span className="text-[#1B3A4B] font-bold">#{log.entity_id}</span>
                  </div>
                )}
              </div>
            </Card>
          ))
        ) : (
          <div className="py-20 text-center bg-[#F8FAFB] rounded-2xl border-2 border-dashed border-[#E0E9ED]">
            <History className="w-12 h-12 text-[#A0B4BE] mx-auto mb-3" />
            <p className="text-[#1B3A4B] font-semibold">No activity logs found</p>
            <p className="text-[#627B87] text-sm">Activities will appear here once users start interacting with the system.</p>
          </div>
        )}
      </div>
    </div>
  );
}

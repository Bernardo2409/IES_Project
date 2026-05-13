import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { useEffect, useRef, useState } from "react";
import { emergencyContactApi, getCurrentUserId, userApi, User, notificationApi } from "../../api";

type HeartRateEmergencyAlertProps = {
  minSafe: number;
  maxSafe: number;
  currentValue: number;
};

export function HeartRateEmergencyAlert({ minSafe, maxSafe, currentValue }: HeartRateEmergencyAlertProps) {
  // ... (previous logic stays similar)
  const getStoredNotificationTime = () => {
    const stored = localStorage.getItem("lastEmergencyNotificationTime");
    return stored ? parseInt(stored, 10) : 0;
  };

  const lastNotificationTime = useRef<number>(getStoredNotificationTime());
  const consecutiveUnsafeCount = useRef(0);
  const isProcessing = useRef(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [shouldShowAlert, setShouldShowAlert] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  
  const COOLDOWN_MS = 10 * 60 * 1000;

  useEffect(() => {
    const userId = getCurrentUserId();
    const isUnsafe = currentValue < minSafe || currentValue > maxSafe;

    if (isUnsafe) {
      consecutiveUnsafeCount.current += 1;
    } else {
      consecutiveUnsafeCount.current = 0;
      setIsDismissed(false); // Reset dismissal when safety is restored
    }

    const processEmergencyAlert = async () => {
      if (consecutiveUnsafeCount.current >= 3) {
        setShouldShowAlert(true);

        const now = Date.now();
        const timeSinceLast = now - lastNotificationTime.current;

        if (lastNotificationTime.current !== 0 && timeSinceLast < COOLDOWN_MS) {
          return;
        }

        if (isProcessing.current) return;
        
        try {
          isProcessing.current = true;
          lastNotificationTime.current = now;
          localStorage.setItem("lastEmergencyNotificationTime", now.toString());

          const user = await userApi.getUserById(userId);
          setCurrentUser(user);

          const contacts = await emergencyContactApi.getContactsByUserId(userId);
          
          if (contacts.length === 0) {
            isProcessing.current = false;
            return;
          }

          for (const contact of contacts) {
            if (!contact.email) continue;

            const templateParams = {
              from_name: "EvoBlast",
              to_name: `${contact.first_name} ${contact.last_name}`,
              user_name: user ? `${user.firstName} ${user.lastName}` : "User",
              name: user ? user.firstName : "User",
              heart_rate: currentValue,
              min_safe: minSafe,
              max_safe: maxSafe,
              to_email: contact.email,
              time: new Date().toLocaleTimeString(),
            };

            await notificationApi.sendEmail(templateParams);
            
            const historyJson = localStorage.getItem("notification_history") || "[]";
            const history = JSON.parse(historyJson);
            const newNotif = {
              id: Date.now() + Math.random(),
              type: "EMERGENCY_EMAIL",
              recipient: contact.email,
              recipientName: `${contact.first_name} ${contact.last_name}`,
              timestamp: new Date().toISOString(),
              heartRate: currentValue
            };
            history.unshift(newNotif);
            localStorage.setItem("notification_history", JSON.stringify(history.slice(0, 20)));
            window.dispatchEvent(new Event("notificationsUpdated"));
          }
        } catch (error) {
          lastNotificationTime.current = 0;
          localStorage.removeItem("lastEmergencyNotificationTime");
        } finally {
          isProcessing.current = false;
        }
      } else {
        setShouldShowAlert(false);
      }
    };

    processEmergencyAlert();
  }, [currentValue, minSafe, maxSafe]);

  if (!shouldShowAlert || isDismissed) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-red-950/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white rounded-[32px] shadow-[0_32px_128px_rgba(220,38,38,0.3)] border-4 border-red-500 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="bg-red-500 p-8 flex flex-col items-center text-white">
          <div className="bg-white/20 p-4 rounded-full mb-4 animate-bounce">
            <AlertTriangle className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-3xl font-black tracking-tight uppercase">Emergency Alert</h2>
          <div className="mt-2 text-red-100 font-medium">CRITICAL CONDITION DETECTED</div>
        </div>
        
        <div className="p-8 text-center">
          <div className="text-5xl font-black text-red-600 mb-4 tabular-nums">
            {currentValue} <span className="text-xl font-bold">BPM</span>
          </div>
          
          <p className="text-[#1B3A4B] text-lg leading-relaxed mb-8">
            Attention: <strong>{currentUser?.firstName || "User"}</strong>, your heart rate is currently outside the safe range ({minSafe}-{maxSafe} BPM). 
            <br /><br />
            <span className="text-red-600 font-bold uppercase tracking-wide">Emergency contacts have been notified.</span>
          </p>
          
          <div className="flex flex-col gap-3">
            <button 
              onClick={() => setIsDismissed(true)}
              className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-lg transition-all active:scale-[0.98] shadow-lg shadow-red-200"
            >
              I am OK - Dismiss Alert
            </button>
            <p className="text-xs text-[#627B87] uppercase tracking-widest font-bold mt-2">
              If this is an error, please adjust your device.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

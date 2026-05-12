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
  // Use localStorage to persist lastNotificationTime across refreshes
  const getStoredNotificationTime = () => {
    const stored = localStorage.getItem("lastEmergencyNotificationTime");
    return stored ? parseInt(stored, 10) : 0;
  };

  const lastNotificationTime = useRef<number>(getStoredNotificationTime());
  const consecutiveUnsafeCount = useRef(0);
  const isProcessing = useRef(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [shouldShowAlert, setShouldShowAlert] = useState(false);
  
  const COOLDOWN_MS = 10 * 60 * 1000;

  useEffect(() => {
    const userId = getCurrentUserId();
    const isUnsafe = currentValue < minSafe || currentValue > maxSafe;

    if (isUnsafe) {
      consecutiveUnsafeCount.current += 1;
    } else {
      consecutiveUnsafeCount.current = 0;
    }

    const processEmergencyAlert = async () => {
      if (consecutiveUnsafeCount.current >= 3) {
        setShouldShowAlert(true);

        const now = Date.now();
        const timeSinceLast = now - lastNotificationTime.current;

        // Check Cooldown -> 10 minutes
        if (lastNotificationTime.current !== 0 && timeSinceLast < COOLDOWN_MS) {
          const timeLeftMs = COOLDOWN_MS - timeSinceLast;
          const minutes = Math.floor(timeLeftMs / 60000);
          const seconds = Math.floor((timeLeftMs % 60000) / 1000);
          console.log(`[ALERT] Cooldown active . Next notification available in: ${minutes}m ${seconds}s`);
          return;
        }

        if (isProcessing.current) return;
        
        try {
          isProcessing.current = true;
          console.log("[ALERT] Sending emergency notification...");
          
          // Update ref AND localStorage immediately
          lastNotificationTime.current = now;
          localStorage.setItem("lastEmergencyNotificationTime", now.toString());

          const user = await userApi.getUserById(userId);
          setCurrentUser(user);

          const contacts = await emergencyContactApi.getContactsByUserId(userId);
          
          if (contacts.length === 0) {
            console.error("[ALERT] No emergency contacts found.");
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
            
            // Save to notification history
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
            history.unshift(newNotif); // Add to beginning
            localStorage.setItem("notification_history", JSON.stringify(history.slice(0, 20))); // Keep last 20
            window.dispatchEvent(new Event("notificationsUpdated"));
            
            console.log(`[ALERT] Email request sent to backend for ${contact.email}`);
          }
        } catch (error) {
          console.error("[ALERT] Error:", error);
          // On error -> clear the time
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

  if (!shouldShowAlert) return null;

  return (
    <Alert variant="destructive" className="mb-6 border-red-600 bg-red-50">
      <AlertTriangle className="h-4 w-4 text-red-600" />
      <AlertTitle className="text-red-800 font-bold">Emergency Alert</AlertTitle>
      <AlertDescription className="text-red-700">
        Attention: {currentUser?.firstName || "User"}'s heart rate has been outside safe limits for multiple readings ({currentValue} BPM). 
        Emergency contacts have been notified.
      </AlertDescription>
    </Alert>
  );
}

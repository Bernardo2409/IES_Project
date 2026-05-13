import { AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { emergencyContactApi, getCurrentUserId, notificationApi, userApi, User } from "../../api";

type HeartRateEmergencyAlertProps = {
  minSafe: number;
  maxSafe: number;
  currentValue: number;
};

export function HeartRateEmergencyAlert({ minSafe, maxSafe, currentValue }: HeartRateEmergencyAlertProps) {
  const consecutiveUnsafeCount = useRef(0);
  const isProcessing = useRef(false);
  const minSafeRef = useRef(minSafe);
  const maxSafeRef = useRef(maxSafe);
  const currentValueRef = useRef(currentValue);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [alertHeartRate, setAlertHeartRate] = useState(0);
  const [shouldShowAlert, setShouldShowAlert] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const COOLDOWN_MS = 10 * 60 * 1000;

  useEffect(() => { minSafeRef.current = minSafe; }, [minSafe]);
  useEffect(() => { maxSafeRef.current = maxSafe; }, [maxSafe]);
  useEffect(() => { currentValueRef.current = currentValue; }, [currentValue]);

  const sendEmergencyNotification = useRef(async (heartRate: number) => {
    if (isProcessing.current) return;

    const now = Date.now();
    const storedTime = localStorage.getItem("lastEmergencyNotificationTime");
    const lastNotificationTime = storedTime ? parseInt(storedTime, 10) : 0;

    if (lastNotificationTime !== 0 && now - lastNotificationTime < COOLDOWN_MS) {
      const remainingMs = COOLDOWN_MS - (now - lastNotificationTime);
      const remainingMin = Math.floor(remainingMs / 60000);
      const remainingSec = Math.floor((remainingMs % 60000) / 1000);
      console.log(`Email em cooldown — faltam ${remainingMin}m ${remainingSec}s para poder enviar novamente.`);
      return;
    }

    try {
      isProcessing.current = true;
      setShouldShowAlert(true);
      setAlertHeartRate(heartRate);
      localStorage.setItem("lastEmergencyNotificationTime", now.toString());

      console.log(`[EmergencyAlert] Sending alert for heart rate: ${heartRate} BPM`);

      const userId = getCurrentUserId();
      const user = await userApi.getUserById(userId);
      setCurrentUser(user);

      const contacts = await emergencyContactApi.getContactsByUserId(userId);

      if (contacts.length === 0) {
        console.warn("⚠️ No emergency contact found — email not sent.");
        return;
      }

      for (const contact of contacts) {
        if (!contact.email) continue;

        const templateParams = {
          to_name: `${contact.first_name} ${contact.last_name}`,
          user_name: user ? `${user.firstName} ${user.lastName}` : "User",
          heart_rate: heartRate,
          min_safe: minSafeRef.current,
          max_safe: maxSafeRef.current,
          to_email: contact.email,
          time: new Date().toLocaleTimeString(),
        };

        console.log(`[EmergencyAlert] Sending email to ${contact.email}...`);
        await notificationApi.sendEmail(templateParams);
        console.log(`📧 Email sent to ${contact.email}`);

        const historyJson = localStorage.getItem("notification_history") || "[]";
        const history = JSON.parse(historyJson);
        history.unshift({
          id: Date.now() + Math.random(),
          type: "EMERGENCY_EMAIL",
          recipient: contact.email,
          recipientName: `${contact.first_name} ${contact.last_name}`,
          timestamp: new Date().toISOString(),
          heartRate,
        });
        localStorage.setItem("notification_history", JSON.stringify(history.slice(0, 20)));
        window.dispatchEvent(new Event("notificationsUpdated"));
      }
    } catch (error) {
      console.error("❌ Error sending emergency email:", error);
      localStorage.removeItem("lastEmergencyNotificationTime");
    } finally {
      isProcessing.current = false;
    }
  });

  useEffect(() => {
    if (currentValue <= 0) return;

    const isUnsafe = currentValue < minSafe || currentValue > maxSafe;

    if (isUnsafe) {
      consecutiveUnsafeCount.current += 1;

      if (consecutiveUnsafeCount.current >= 3) {
        sendEmergencyNotification.current(currentValue);
      }
    } else {
      consecutiveUnsafeCount.current = 0;
      setShouldShowAlert(false);
      setIsDismissed(false);
    }
  }, [currentValue, minSafe, maxSafe]);

  useEffect(() => {
    const onHeartRateReading = (e: Event) => {
      const value: number = (e as CustomEvent).detail?.value;
      if (typeof value !== 'number') return;

      const isUnsafe = value < minSafeRef.current || value > maxSafeRef.current;

      if (isUnsafe) {
        consecutiveUnsafeCount.current += 1;

        if (consecutiveUnsafeCount.current >= 3) {
          sendEmergencyNotification.current(value);
        }
      } else {
        consecutiveUnsafeCount.current = 0;
        setShouldShowAlert(false);
        setIsDismissed(false);
      }
    };

    window.addEventListener('heartRateReading', onHeartRateReading as EventListener);
    return () => window.removeEventListener('heartRateReading', onHeartRateReading as EventListener);
  }, []);

  if (!shouldShowAlert || isDismissed) return null;

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-full max-w-md px-4 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-red-50 border-2 border-red-500 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center gap-4">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center animate-pulse">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        
        <div>
          <h2 className="text-[24px] font-bold text-red-700">Heart Rate Emergency</h2>
          <p className="text-red-600 font-medium">Critical heart rate detected: {alertHeartRate} BPM</p>
        </div>

        <div className="bg-white/50 rounded-2xl p-4 w-full">
          <p className="text-sm text-red-800">
            {currentUser 
              ? `Emergency contacts for ${currentUser.firstName} have been notified via email.`
              : "Emergency contacts have been notified via email."
            }
          </p>
        </div>

        <button 
          onClick={() => setIsDismissed(true)}
          className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl transition-colors shadow-lg"
        >
          Dismiss Alert
        </button>
      </div>
    </div>
  );
}

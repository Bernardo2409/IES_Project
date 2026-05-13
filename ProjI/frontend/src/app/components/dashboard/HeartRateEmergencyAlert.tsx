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

  // Keep refs in sync with latest props so event listeners always see current values
  useEffect(() => { minSafeRef.current = minSafe; }, [minSafe]);
  useEffect(() => { maxSafeRef.current = maxSafe; }, [maxSafe]);
  useEffect(() => { currentValueRef.current = currentValue; }, [currentValue]);

  // Core alert logic — uses refs so it's always up-to-date inside event listeners
  const sendEmergencyNotification = useRef(async (heartRate: number) => {
    if (isProcessing.current) return;

    const now = Date.now();
    const storedTime = localStorage.getItem("lastEmergencyNotificationTime");
    const lastNotificationTime = storedTime ? parseInt(storedTime, 10) : 0;

    if (lastNotificationTime !== 0 && now - lastNotificationTime < COOLDOWN_MS) {
      const remainingMs = COOLDOWN_MS - (now - lastNotificationTime);
      const remainingMin = Math.floor(remainingMs / 60000);
      const remainingSec = Math.floor((remainingMs % 60000) / 1000);
      console.log(`📵 Email em cooldown — faltam ${remainingMin}m ${remainingSec}s para poder enviar novamente.`);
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
        console.warn("⚠️ Nenhum contacto de emergência encontrado — email não enviado.");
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
        console.log(`📧 Email enviado a ${contact.email}`);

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
      console.error("❌ Erro ao enviar email de emergência:", error);
      localStorage.removeItem("lastEmergencyNotificationTime");
    } finally {
      isProcessing.current = false;
    }
  });

  // ── Real sensor data: count consecutive unsafe readings from props ──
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

  // ── Test button: 'heartRateReading' event fires 3 times with 700ms delay ──
  // Each event increments the counter independently of React renders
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
  }, []); // empty deps — uses refs for minSafe/maxSafe so always up-to-date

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
            {alertHeartRate || currentValue} <span className="text-xl font-bold">BPM</span>
          </div>

          <p className="text-[#1B3A4B] text-lg leading-relaxed mb-8">
            Attention: <strong>{currentUser?.firstName || "User"}</strong>, your heart rate is currently outside the safe range ({minSafe}-{maxSafe} BPM).
            <br /><br />
            <span className="text-red-600 font-bold uppercase tracking-wide">Emergency contacts have been notified.</span>
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => {
                setIsDismissed(true);
                consecutiveUnsafeCount.current = 0;
              }}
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

// app/components/dashboard/DashboardMiddleColumn.tsx
import { HeartRateCard } from "../HeartRateCard";
import { Spo2Card } from "./Spo2Card";
import { Button } from "../ui/button";
import { AlertTriangle } from "lucide-react";
import { readingApi, getCurrentUserId } from "../../api";

type DashboardMiddleColumnProps = {
  heartRate: number;
  minSafe: number;
  maxSafe: number;
  spo2Metrics: any[]; // Propriedade nova para os dados da DB
};

export function DashboardMiddleColumn({
  heartRate,
  minSafe,
  maxSafe,
  spo2Metrics,
}: DashboardMiddleColumnProps) {
  const userId = getCurrentUserId();

  return (
    <div className="flex flex-col gap-8">
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          try {
            const emergencyTrigger = maxSafe + 10;
            const values = [emergencyTrigger, emergencyTrigger + 1, emergencyTrigger + 2];

            // Clear cooldown so the test always triggers the email
            localStorage.removeItem('lastEmergencyNotificationTime');

            // Post the 3 readings to backend
            for (const v of values) {
              await readingApi.postReading(v, 'HEART_RATE').catch((err) => console.error('Failed to add test reading', err));
            }

            // Fire 3 separate 'heartRateReading' events with 700ms between each.
            // HeartRateEmergencyAlert listens to this event and counts them independently
            // of React rendering — guaranteeing consecutiveUnsafeCount reaches >= 3.
            for (let i = 0; i < values.length; i++) {
              window.dispatchEvent(new CustomEvent('heartRateReading', {
                detail: { value: values[i] }
              }));
              if (i < values.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 700));
              }
            }

            // Also notify Dashboard to refresh its displayed heart rate
            window.dispatchEvent(new CustomEvent('readingAdded', {
              detail: { type: 'HEART_RATE', value: values[values.length - 1] }
            }));
          } catch (e) {
            console.error("Failed to add test reading", e);
          }
        }}
        className="w-full border-red-200 text-red-600 hover:bg-red-50 font-bold rounded-xl flex gap-2 h-10 shadow-sm"
      >
        <AlertTriangle className="w-4 h-4" />
        Test Emergency ({maxSafe + 10} BPM)
      </Button>

      <HeartRateCard
        heartRate={heartRate}
        minSafe={minSafe}
        maxSafe={maxSafe}
      />
      <Spo2Card metrics={spo2Metrics} />
    </div>
  );
}
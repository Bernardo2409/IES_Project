import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";

type HeartRateEmergencyAlertProps = {
  minSafe: number;
  maxSafe: number;
};

export function HeartRateEmergencyAlert({ minSafe, maxSafe }: HeartRateEmergencyAlertProps) {
  return (
    <Alert variant="destructive" className="mb-6 border-red-600 bg-red-50">
      <AlertTriangle className="h-4 w-4 text-red-600" />
      <AlertTitle className="text-red-800 font-bold">Emergency Alert</AlertTitle>
      <AlertDescription className="text-red-700">
        Your heart rate is out of the safe range ({minSafe}-{maxSafe} BPM), your emergency contact has been notified.
      </AlertDescription>
    </Alert>
  );
}

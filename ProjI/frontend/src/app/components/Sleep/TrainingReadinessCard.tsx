import { Activity, Dumbbell, ShieldAlert } from "lucide-react";
import { Card } from "../ui/card";

type TrainingReadinessCardProps = {
  sleepQuality: number;
  restingHrDelta: number;
  recoveryScore: number;
};

export function TrainingReadinessCard({
  sleepQuality,
  restingHrDelta,
  recoveryScore,
}: TrainingReadinessCardProps) {
  const shouldReduceLoad = restingHrDelta >= 5 || recoveryScore < 80;
  const recommendation = shouldReduceLoad ? "Easy run recommended" : "Ready for intense training";

  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-3">
        <div>
          <h3 className="text-[16px] font-semibold text-[#273240]">Training Readiness</h3>
          <p className="text-[12px] text-[#627B87] mt-1">
            Morning decision support using sleep quality, recovery score, and resting heart-rate changes.
          </p>
        </div>
        <div
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12px] font-semibold ${
            shouldReduceLoad
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
              : "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534]"
          }`}
        >
          {shouldReduceLoad ? <ShieldAlert className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
          {recommendation}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <Card className="p-3 border border-[#BFDBFE] bg-[#EFF6FF] rounded-xl">
          <p className="text-[11px] uppercase tracking-wide text-[#1D4ED8] mb-1">Sleep quality</p>
          <p className="text-[22px] font-bold text-[#1E3A8A]">{sleepQuality}%</p>
          <p className="text-[11px] text-[#1E40AF] mt-1">Good overnight quality detected.</p>
        </Card>

        <Card className="p-3 border border-[#FECACA] bg-[#FEF2F2] rounded-xl">
          <p className="text-[11px] uppercase tracking-wide text-[#B91C1C] mb-1">Resting HR delta</p>
          <p className="text-[22px] font-bold text-[#991B1B]">+{restingHrDelta} BPM</p>
          <p className="text-[11px] text-[#B91C1C] mt-1">Higher than your weekly baseline.</p>
        </Card>

        <Card className="p-3 border border-[#FDE68A] bg-[#FFFBEB] rounded-xl">
          <p className="text-[11px] uppercase tracking-wide text-[#B45309] mb-1">Recovery score</p>
          <p className="text-[22px] font-bold text-[#92400E]">{recoveryScore}%</p>
          <p className="text-[11px] text-[#B45309] mt-1">Moderate readiness for hard sessions.</p>
        </Card>
      </div>

      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-3">
        <p className="text-[12px] text-[#273240] font-medium flex items-center gap-1.5">
          <Activity className="w-4 h-4 text-[#707FDD]" />
          Coach insight
        </p>
        <p className="text-[11px] text-[#627B87] mt-1 leading-5">
          Even with good sleep quality, the elevated resting HR and {recoveryScore}% recovery suggest incomplete
          recovery from previous training. Prefer an easy run today to avoid overload.
        </p>
      </div>
    </Card>
  );
}

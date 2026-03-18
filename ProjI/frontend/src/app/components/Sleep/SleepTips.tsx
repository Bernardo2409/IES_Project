import { Card } from "../ui/card";

export function SleepTips() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#707FDD]/10 to-transparent">
        <h4 className="text-[14px] font-semibold text-[#273240] mb-1.5">Consistent Schedule</h4>
        <p className="text-[13px] text-[#627B87]">
          Try to go to bed and wake up at the same time every day, even on weekends.
        </p>
      </Card>
      <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#4ECDC4]/10 to-transparent">
        <h4 className="text-[14px] font-semibold text-[#273240] mb-1.5">Optimal Temperature</h4>
        <p className="text-[13px] text-[#627B87]">Keep your bedroom cool (15-19)°C for better sleep quality.</p>
      </Card>
      <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#FFB347]/10 to-transparent">
        <h4 className="text-[14px] font-semibold text-[#273240] mb-1.5">Screen Time</h4>
        <p className="text-[13px] text-[#627B87]">
          Avoid screens at least 1 hour before bedtime to improve sleep onset.
        </p>
      </Card>
    </div>
  );
}

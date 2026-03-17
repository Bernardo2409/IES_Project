import { Card } from "../ui/card";

interface AchievementProps {
  title: string;
  description: string;
  icon: string | React.ReactNode;
}

export function AchievementCard({ title, description, icon }: AchievementProps) {
  return (
    <Card className="p-4 border border-[#E5E7EB] rounded-xl bg-white flex flex-col items-center text-center gap-2 hover:shadow-md transition-shadow">
      <div className="text-[28px] bg-slate-50 w-14 h-14 flex items-center justify-center rounded-full">
        {icon}
      </div>
      <div>
        <h3 className="text-[14px] font-semibold text-[#273240] leading-tight mb-1">{title}</h3>
        <p className="text-[11px] text-[#627B87] line-clamp-2">{description}</p>
      </div>
    </Card>
  );
}
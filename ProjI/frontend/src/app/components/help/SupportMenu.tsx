import { LucideIcon } from "lucide-react";
import { Button } from "../ui/button";

export interface SupportOption {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

interface SupportMenuProps {
  options: SupportOption[];
  activeOption: string;
  onSelect: (optionId: string) => void;
}

export default function SupportMenu({ options, activeOption, onSelect }: SupportMenuProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-8">
      {options.map((option) => {
        const isActive = option.id === activeOption;

        return (
          <Button
            key={option.id}
            variant="outline"
            onClick={() => onSelect(option.id)}
            className={`h-auto justify-start p-4 text-left border transition-all ${
              isActive
                ? "border-[#707FDD] bg-[#707FDD]/10 text-[#4E5DC8]"
                : "border-[#E5E7EB] bg-white text-[#273240] hover:bg-[#F8F9FC]"
            }`}
          >
            <span className="flex items-start gap-3">
              <option.icon className={`w-5 h-5 shrink-0 mt-0.5 ${isActive ? "text-[#707FDD]" : "text-[#627B87]"}`} />
              <span>
                <span className="block text-[14px] font-semibold">{option.label}</span>
                <span className="block text-[12px] text-[#627B87] leading-relaxed">{option.description}</span>
              </span>
            </span>
          </Button>
        );
      })}
    </div>
  );
}

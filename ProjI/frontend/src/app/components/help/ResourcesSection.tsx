import { BookOpen, ExternalLink } from "lucide-react";
import { Card } from "../ui/card";

const resources = [
  {
    title: "Getting Started Guide",
    description: "Learn the basics of tracking your health and setting up your first goals",
    icon: BookOpen,
  },
  {
    title: "Sleep Optimization Tips",
    description: "Expert advice on improving your sleep quality and duration",
    icon: BookOpen,
  },
  {
    title: "Activity Best Practices",
    description: "Maximize your workouts and daily activity for better results",
    icon: BookOpen,
  },
];

export default function ResourcesSection() {
  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resources.map((resource, index) => (
          <Card
            key={index}
            className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
          >
            <h3 className="text-[18px] font-semibold text-[#273240] mb-2">{resource.title}</h3>
            <p className="text-[14px] text-[#627B87]">{resource.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

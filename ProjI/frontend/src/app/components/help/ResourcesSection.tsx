import { BookOpen, ExternalLink } from "lucide-react";
import { Card } from "../ui/card";

const resources = [
  {
    title: "Getting Started Guide",
    description: "Learn the basics of tracking your health and setting up your first goals",
    icon: BookOpen,
    link: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
  },
  {
    title: "Sleep Optimization Tips",
    description: "Expert advice on improving your sleep quality and duration",
    icon: BookOpen,
    link: "https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/",
  },
  {
    title: "Activity Best Practices",
    description: "Maximize your workouts and daily activity for better results",
    icon: BookOpen,
    link: "https://www.mayoclinic.org/healthy-lifestyle/fitness/basics/fitness-basics/hlv-20049447",
  },
];

export default function ResourcesSection() {
  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resources.map((resource, index) => (
          <Card
            key={index}
            onClick={() => resource.link && window.open(resource.link, "_blank", "noopener,noreferrer")}
            className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer group flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-[#F1F2F7] rounded-lg text-[#707FDD]">
                  <resource.icon className="w-5 h-5" />
                </div>
                <ExternalLink className="w-4 h-4 text-[#627B87] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <h3 className="text-[18px] font-semibold text-[#273240] mb-2">{resource.title}</h3>
              <p className="text-[14px] text-[#627B87] leading-relaxed">{resource.description}</p>
            </div>
            
            <div className="mt-4 flex items-center gap-1 text-[12px] font-medium text-[#707FDD] opacity-0 group-hover:opacity-100 transition-opacity">
              Read Article 
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

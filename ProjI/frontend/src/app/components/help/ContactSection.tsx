import { MessageCircle, BookOpen } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";

interface ContactSectionProps {
  onSwitchTab?: (tabId: string) => void;
}

export default function ContactSection({ onSwitchTab }: ContactSectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      {/* EvoBot Card */}
      <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col items-center text-center">
        <div className="p-5 bg-[#98D17B]/10 rounded-full mb-6">
          <MessageCircle className="w-8 h-8 text-[#98D17B]" />
        </div>
        <h3 className="text-[20px] font-semibold text-[#273240] mb-3">EvoBot Assistant</h3>
        <p className="text-[15px] text-[#627B87] mb-6 leading-relaxed flex-1">
          Get instant answers about your health metrics, goals, and app features. EvoBot is available 24/7 to help you.
        </p>
        <Button 
          size="lg"
          className="w-full bg-[#98D17B] hover:bg-[#86c06a] text-white font-bold rounded-xl shadow-sm px-8"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('openChatBot'));
          }}
        >
          Ask EvoBot Now
        </Button>
      </Card>

      {/* Knowledge Base Card */}
      <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#98D17B]/5 to-white shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center">
        <div className="p-5 bg-[#707FDD]/10 rounded-full mb-6">
          <BookOpen className="w-8 h-8 text-[#707FDD]" />
        </div>
        <h3 className="text-[20px] font-semibold text-[#273240] mb-3">Knowledge Base</h3>
        <p className="text-[15px] text-[#627B87] mb-6 leading-relaxed flex-1">
          Browse our FAQ and Glossary sections above for detailed information on how we calculate your health metrics and established safety ranges.
        </p>
        <div className="w-full flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1 border-[#707FDD] text-[#707FDD] hover:bg-[#707FDD]/5 rounded-xl"
            onClick={() => {
              if (onSwitchTab) {
                onSwitchTab("faq");
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            Explore FAQ
          </Button>
        </div>
      </Card>
    </div>
  );
}

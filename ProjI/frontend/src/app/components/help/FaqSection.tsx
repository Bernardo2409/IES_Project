import { HelpCircle } from "lucide-react";
import { Card } from "../ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

const faqs = [
  {
    question: "What is EvoBot and how can it help me?",
    answer:
      "EvoBot is your personal health assistant. You can ask it about your daily steps, sleep quality, heart rate averages, and more. Just type your question in the chat bubble at the bottom right of the screen!",
  },
  {
    question: "How do Emergency Alerts work?",
    answer:
      "If our system detects a consistently abnormal heart rate (too high or too low) over multiple readings, it automatically triggers an emergency alert. This alert notifies your designated emergency contacts via email with your current heart rate and timestamp.",
  },
  {
    question: "How does the app track my sleep?",
    answer:
      "Our app uses advanced algorithms combined with your device's sensors to monitor your sleep patterns. It tracks your movements and heart rate throughout the night to determine different sleep stages including light sleep, deep sleep, and REM sleep.",
  },
  {
    question: "What counts as an 'active minute'?",
    answer:
      "Active minutes are any minutes where your heart rate is elevated above your resting heart rate. This includes activities like walking, running, cycling, or any exercise that gets your heart pumping.",
  },
  {
    question: "Can I customize my health goals?",
    answer:
      "Yes! You can update your daily step goals, calorie targets, and heart rate thresholds in your Profile settings. These goals help EvoBot and the dashboard provide more personalized feedback.",
  },
];

export default function FaqSection() {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-[20px] font-semibold text-[#273240]">Frequently Asked Questions</h2>
      </div>
      <Card className="border border-[#E5E7EB] rounded-xl bg-white shadow-sm overflow-hidden">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`} className="border-b border-[#E5E7EB] last:border-0">
              <AccordionTrigger className="px-6 py-4 hover:bg-[#F1F2F7]/50 text-left">
                <span className="text-[15px] font-medium text-[#273240]">{faq.question}</span>
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-4">
                <p className="text-[14px] text-[#627B87] leading-relaxed">{faq.answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Card>
    </div>
  );
}

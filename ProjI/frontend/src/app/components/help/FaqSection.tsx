import { HelpCircle } from "lucide-react";
import { Card } from "../ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

const faqs = [
  {
    question: "How does the app track my sleep?",
    answer:
      "Our app uses advanced algorithms combined with your device's sensors to monitor your sleep patterns. It tracks your movements and heart rate throughout the night to determine different sleep stages including light sleep, deep sleep, and REM sleep.",
  },
  {
    question: "What counts as an 'active minute'?",
    answer:
      "Active minutes are any minutes where your heart rate is elevated above your resting heart rate. This includes activities like walking, running, cycling, or any exercise that gets your heart pumping. We recommend aiming for at least 30 active minutes per day.",
  },
  {
    question: "How accurate is the step counter?",
    answer:
      "Our step counter uses your device's accelerometer and has been calibrated to be accurate within 5% of actual steps. For best accuracy, make sure your device is properly secured and positioned according to the manufacturer's guidelines.",
  },
  {
    question: "Can I sync data from other fitness devices?",
    answer:
      "Yes! The app supports integration with popular fitness trackers and smartwatches. Go to Settings > Connected Devices to pair your device and automatically sync your health data.",
  },
  {
    question: "How is sleep quality calculated?",
    answer:
      "Sleep quality is determined by multiple factors including total sleep duration, time spent in deep sleep, number of interruptions, consistency with your sleep schedule, and how quickly you fall asleep. A score above 80% is considered excellent.",
  },
  {
    question: "Why are my weekend stats different?",
    answer:
      "Many people have different activity patterns on weekends compared to weekdays. The app tracks these differences to help you identify patterns and maintain consistency. If you notice significant drops in weekend activity, try scheduling active weekend activities.",
  },
];

export default function FaqSection() {
  const visibleFaqs = faqs.length > 1 ? [faqs[0], faqs[faqs.length - 1]] : faqs;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <h2 className="text-[20px] font-semibold text-[#273240]">Frequently Asked Questions</h2>
      </div>
      <Card className="border border-[#E5E7EB] rounded-xl bg-white shadow-sm overflow-hidden">
        <Accordion type="single" collapsible className="w-full">
          {visibleFaqs.map((faq, index) => (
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

import { HelpCircle, BookOpen, MessageCircle, Mail, Phone, ExternalLink } from "lucide-react";
import { Card } from "../components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { Button } from "../components/ui/button";

const faqs = [
  {
    question: "How does the app track my sleep?",
    answer: "Our app uses advanced algorithms combined with your device's sensors to monitor your sleep patterns. It tracks your movements and heart rate throughout the night to determine different sleep stages including light sleep, deep sleep, and REM sleep.",
  },
  {
    question: "What counts as an 'active minute'?",
    answer: "Active minutes are any minutes where your heart rate is elevated above your resting heart rate. This includes activities like walking, running, cycling, or any exercise that gets your heart pumping. We recommend aiming for at least 30 active minutes per day.",
  },
  {
    question: "How accurate is the step counter?",
    answer: "Our step counter uses your device's accelerometer and has been calibrated to be accurate within 5% of actual steps. For best accuracy, make sure your device is properly secured and positioned according to the manufacturer's guidelines.",
  },
  {
    question: "Can I sync data from other fitness devices?",
    answer: "Yes! The app supports integration with popular fitness trackers and smartwatches. Go to Settings > Connected Devices to pair your device and automatically sync your health data.",
  },
  {
    question: "How is sleep quality calculated?",
    answer: "Sleep quality is determined by multiple factors including total sleep duration, time spent in deep sleep, number of interruptions, consistency with your sleep schedule, and how quickly you fall asleep. A score above 80% is considered excellent.",
  },
  {
    question: "Why are my weekend stats different?",
    answer: "Many people have different activity patterns on weekends compared to weekdays. The app tracks these differences to help you identify patterns and maintain consistency. If you notice significant drops in weekend activity, try scheduling active weekend activities.",
  },
];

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

export default function Help() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-[32px] font-bold text-[#273240] mb-2">Help Center</h1>
        <p className="text-[#627B87] text-[14px]">Find answers and get support</p>
      </div>

      {/* Quick Contact */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex flex-col items-center text-center">
            <div className="p-4 bg-[#707FDD]/10 rounded-full mb-4">
              <MessageCircle className="w-6 h-6 text-[#707FDD]" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#273240] mb-2">Live Chat</h3>
            <p className="text-[14px] text-[#627B87] mb-4">Get instant help from our support team</p>
            <Button variant="outline" size="sm" className="w-full">
              Start Chat
            </Button>
          </div>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex flex-col items-center text-center">
            <div className="p-4 bg-[#4ECDC4]/10 rounded-full mb-4">
              <Mail className="w-6 h-6 text-[#4ECDC4]" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#273240] mb-2">Email Support</h3>
            <p className="text-[14px] text-[#627B87] mb-4">We'll respond within 24 hours</p>
            <Button variant="outline" size="sm" className="w-full">
              Send Email
            </Button>
          </div>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer">
          <div className="flex flex-col items-center text-center">
            <div className="p-4 bg-[#FFB347]/10 rounded-full mb-4">
              <Phone className="w-6 h-6 text-[#FFB347]" />
            </div>
            <h3 className="text-[16px] font-semibold text-[#273240] mb-2">Phone Support</h3>
            <p className="text-[14px] text-[#627B87] mb-4">Available Mon-Fri 9am-5pm</p>
            <Button variant="outline" size="sm" className="w-full">
              Call Now
            </Button>
          </div>
        </Card>
      </div>

      {/* FAQs */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="w-5 h-5 text-[#707FDD]" />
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

      {/* Resources */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-[#4ECDC4]" />
          <h2 className="text-[20px] font-semibold text-[#273240]">Helpful Resources</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {resources.map((resource, index) => (
            <Card key={index} className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
              <div className="flex items-start justify-between mb-3">
                <resource.icon className="w-5 h-5 text-[#707FDD]" />
                <ExternalLink className="w-4 h-4 text-[#627B87] group-hover:text-[#707FDD] transition-colors" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#273240] mb-2">{resource.title}</h3>
              <p className="text-[14px] text-[#627B87]">{resource.description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Contact Form */}
      <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#707FDD]/5 to-white shadow-sm">
        <h2 className="text-[20px] font-semibold text-[#273240] mb-2">Still need help?</h2>
        <p className="text-[14px] text-[#627B87] mb-6">Can't find what you're looking for? Our support team is here to help.</p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button className="bg-[#707FDD] hover:bg-[#5a67ba] text-white">
            Contact Support
          </Button>
          <Button variant="outline">
            Browse Documentation
          </Button>
        </div>
      </Card>

      {/* Additional Info */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <h3 className="text-[16px] font-semibold text-[#273240] mb-3">System Status</h3>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <p className="text-[14px] text-[#273240]">All systems operational</p>
          </div>
          <p className="text-[12px] text-[#627B87]">Last updated: March 15, 2026 at 2:30 PM</p>
        </Card>

        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm">
          <h3 className="text-[16px] font-semibold text-[#273240] mb-3">App Version</h3>
          <p className="text-[14px] text-[#273240] mb-2">Version 2.4.1</p>
          <p className="text-[12px] text-[#627B87]">Released: March 10, 2026</p>
        </Card>
      </div>
    </div>
  );
}

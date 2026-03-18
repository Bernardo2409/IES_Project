import { MessageCircle, Mail, Phone } from "lucide-react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";

export default function ContactSection() {
  return (
    <>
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

      <Card className="p-8 border border-[#E5E7EB] rounded-xl bg-gradient-to-br from-[#707FDD]/5 to-white shadow-sm mb-8">
        <h2 className="text-[20px] font-semibold text-[#273240] mb-2">Still need help?</h2>
        <p className="text-[14px] text-[#627B87] mb-6">
          Can't find what you're looking for? Our support team is here to help.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button className="bg-[#707FDD] hover:bg-[#5a67ba] text-white">Contact Support</Button>
          <Button variant="outline">Browse Documentation</Button>
        </div>
      </Card>
    </>
  );
}

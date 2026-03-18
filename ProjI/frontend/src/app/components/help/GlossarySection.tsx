import { Card } from "../ui/card";

const glossaryCards = [
  {
    title: "Heart Metrics",
    items: [
      {
        term: "BPM (Beats Per Minute)",
        definition: "Number of heart beats in one minute. It indicates exercise intensity and recovery.",
      },
      {
        term: "RHR (Resting Heart Rate)",
        definition: "Heart rate while fully at rest, usually measured right after waking up.",
      },
    ],
    ranges: [
      {
        metric: "Resting heart rate (adults)",
        value: "60-100 BPM",
      },
    ],
  },
  {
    title: "Sleep Metrics",
    items: [
      {
        term: "REM Sleep",
        definition: "Sleep stage linked to memory consolidation, learning, and emotional recovery.",
      },
      {
        term: "Sleep Quality",
        definition: "Combined score based on duration, consistency, interruptions, and sleep stages.",
      },
    ],
    ranges: [
      {
        metric: "Sleep duration ",
        value: "7-9 hours",
      },
    ],
  },
  {
    title: "Oxygen & Activity",
    items: [
      {
        term: "SpO2",
        definition: "Blood oxygen saturation percentage captured by your wearable sensor.",
      },
      {
        term: "Active Minutes",
        definition: "Minutes where your heart rate is above resting levels due to moderate or intense movement.",
      },
    ],
    ranges: [
      {
        metric: "Blood oxygen (SpO2)",
        value: "95-100%",
      },
      {
        metric: "Daily active minutes",
        value: "30+ min/day",
      },
    ],
  },
];

export default function GlossarySection() {
  return (
    <div className="mb-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {glossaryCards.map((card) => (
          <Card key={card.title} className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow">
            <h2 className="text-[18px] font-semibold text-[#273240] mb-4">{card.title}</h2>

            <div className="space-y-3 mb-5">
              {card.items.map((item) => (
                <div key={item.term} className="pb-3 border-b border-[#E5E7EB] last:border-b-0 last:pb-0">
                  <p className="text-[14px] font-semibold text-[#273240] mb-1">{item.term}</p>
                  <p className="text-[13px] text-[#627B87] leading-relaxed">{item.definition}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {card.ranges.map((range) => (
                <div key={range.metric} className="p-3 rounded-lg bg-[#F8F9FC] border border-[#E5E7EB]">
                  <p className="text-[12px] text-[#627B87]">{range.metric}</p>
                  <p className="text-[14px] text-[#4E5DC8] font-semibold mt-1">{range.value}</p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

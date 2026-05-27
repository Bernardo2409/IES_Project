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
    title: "Safety & Assistance",
    items: [
      {
        term: "Emergency Alert",
        definition: "An automated notification system that contacts your emergency list if critical heart rate thresholds are exceeded.",
      },
      {
        term: "EvoBot",
        definition: "EvoBlast's AI assistant that provides instant access to your health metrics and general fitness advice.",
      },
    ],
    ranges: [
      {
        metric: "Anomaly detection",
        value: "2+ consecutive readings",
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
          </Card>
        ))}
        {/* Calculation details card (English) */}
        <Card className="p-6 border border-[#E5E7EB] rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow md:col-span-3">
          <h2 className="text-[20px] font-bold text-[#273240] mb-6 border-b pb-4 flex items-center gap-2">
            Calculations & Intervals
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col">
              <p className="text-[15px] font-bold text-[#707FDD] mb-2 uppercase tracking-tight">Safe heart-rate interval</p>
              <p className="text-[13px] text-[#627B87] leading-relaxed">If you don't set values manually, the backend calculates a safe interval from your age using Tanaka's formula: <em className="text-[#273240]">HRmax ≈ 208 − 0.7 × age</em>. The safe maximum is taken as roughly <em className="text-[#273240]">85%</em> of HRmax. A default minimum of 60 BPM is used; the system falls back to 50/120 if no per-user values are present. These thresholds are stored on your profile and can be edited in the Profile page.</p>
            </div>

            <div className="flex flex-col">
              <p className="text-[15px] font-bold text-[#707FDD] mb-2 uppercase tracking-tight">Sleep metrics</p>
              <p className="text-[13px] text-[#627B87] leading-relaxed">Sleep metrics are derived from device/sensor readings. Common outputs include total sleep duration, % REM vs NREM, number of awakenings, and sleep onset latency. The <span className="text-[#273240] font-medium">"sleep quality"</span> score is a composite (0–100) that combines duration, efficiency, interruptions, and proportions of deep/REM sleep; it is normalized to give a single quick reference.</p>
            </div>

            <div className="flex flex-col">
              <p className="text-[15px] font-bold text-[#707FDD] mb-2 uppercase tracking-tight">Anomaly detection & alerts</p>
              <p className="text-[13px] text-[#627B87] leading-relaxed">For heart-rate, the backend treats a value as anomalous only when there are two consecutive readings outside your safe interval; once confirmed it notifies your registered emergency contacts. A <span className="text-[#273240] font-medium">10-minute cooldown</span> is applied between emergency notifications to avoid spamming contacts.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

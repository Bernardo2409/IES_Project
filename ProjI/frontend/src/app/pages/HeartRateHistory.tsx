import { useEffect, useState } from "react";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";

type HeartRateEntry = {
  value: number;
  recordedAt: string;
};

export default function HeartRateHistory() {
  const [history, setHistory] = useState<HeartRateEntry[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("heartRateHistory");
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch {
        setHistory([]);
      }
    }
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("heartRateHistory");
    setHistory([]);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="p-8 bg-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-[24px] font-semibold text-[#273240]">History of heart rates</h1>
        <Button variant="outline" size="sm" onClick={clearHistory}>
          Clean history
        </Button>
      </div>

      {history.length === 0 ? (
        <Card className="p-6 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
          <p className="text-[14px] text-[#627B87]">There are currently no values registred, click on “Check Heart Rate” in the dashboard.</p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {history.map((entry, idx) => (
            <Card key={`${entry.recordedAt}-${idx}`} className="p-4 border border-[#E5E7EB] rounded-lg bg-white shadow-sm">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-[16px] font-semibold text-[#273240]">{entry.value} BPM</p>
                  <p className="text-[12px] text-[#627B87]">{formatDate(entry.recordedAt)}</p>
                </div>
                <span className="text-[11px] px-2 py-1 bg-[#F1F2F7] rounded-full text-[#627B87]">#{history.length - idx}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function DashboardHeader() {
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long' 
  });

  return (
    <div className="w-full">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h1 className="text-[32px] font-bold text-[#273240] mb-2">
            Health Dashboard
          </h1>
          <p className="text-[#627B87] text-[14px]">
            Overview of your vital signs and daily progress
          </p>
        </div>
        <p className="text-[#627B87] font-bold mt-1 uppercase text-xs tracking-widest opacity-80">
          {today}
        </p>
      </div>
    </div>
  );
}






































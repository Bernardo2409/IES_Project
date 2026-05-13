export function DashboardHeader() {
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long' 
  });

  return (
    <div className="mb-2">
      <p className="text-[#627B87] font-bold mt-1 uppercase text-xs tracking-widest opacity-80">
        {today}
      </p>
    </div>
  );
}

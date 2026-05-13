export default function Spinner({
  message = "Loading...",
}: {
  message?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 rounded-full border-4 border-[#4CAF82]/20 border-t-[#4CAF82] animate-spin" />
      <p className="text-sm font-medium text-[#627B87]">{message}</p>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat materi"
      className="mx-auto max-w-5xl animate-pulse space-y-6 p-6"
    >
      <div className="h-6 w-48 rounded bg-[#d0d0d5] dark:bg-[#2a2a40]" />
      <div className="h-32 w-full rounded-[4px] bg-[#e5e6e8] dark:bg-[#1b1b32]" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-24 rounded-[4px] bg-[#e5e6e8] dark:bg-[#1b1b32]" />
        <div className="h-24 rounded-[4px] bg-[#e5e6e8] dark:bg-[#1b1b32]" />
      </div>
    </div>
  );
}

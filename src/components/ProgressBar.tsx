interface ProgressBarProps {
  value: number; // 0..100
  label?: string;
  showPercentage?: boolean;
  thin?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  label = 'Progres belajar',
  showPercentage = false,
  thin = false,
  className = '',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  return (
    <div className={`w-full ${className}`.trim()}>
      {showPercentage && (
        <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#3b3b4f] dark:text-[#d0d0d5]">
          <span>{label}</span>
          <span>{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className={`w-full overflow-hidden rounded-full bg-[#d0d0d5] dark:bg-[#2a2a40] ${
          thin ? 'h-1.5' : 'h-2.5'
        }`}
      >
        <div
          className="h-full bg-[#f1be32] transition-all duration-300 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

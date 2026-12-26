import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { isSpeechSupported } from '@/lib/speech';
import type { AudioQueue } from '@/lib/useAudioQueue';

/** Player controls for useAudioQueue. Stays visible below the site header while reading. */
export function AudioQueueBar({ queue, hint }: { queue: AudioQueue; hint: string }) {
  const { state, active, rate, error } = queue;
  if (!isSpeechSupported()) return null;

  return (
    <div
      role="group"
      aria-label="Pemutar audio"
      className="card-fcc sticky top-[calc(var(--header-height,60px)+8px)] z-20 flex flex-wrap items-center justify-between gap-2 border-l-4 border-l-[#f1be32] p-3 shadow-sm sm:p-4"
    >
      <div className="flex flex-wrap items-center gap-2">
        {state === 'playing' ? (
          <button
            type="button"
            onClick={queue.pause}
            aria-label="Jeda bacaan audio"
            className="btn-fcc-primary py-1.5 text-xs sm:text-sm"
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
            Jeda
          </button>
        ) : (
          <button
            type="button"
            onClick={queue.play}
            aria-label={
              state === 'paused'
                ? 'Lanjutkan bacaan audio'
                : 'Putar audio otomatis dari awal sampai selesai'
            }
            className="btn-fcc-primary py-1.5 text-xs sm:text-sm"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {state === 'paused' ? 'Lanjutkan' : 'Putar Semua'}
          </button>
        )}

        {state !== 'idle' && (
          <button
            type="button"
            onClick={queue.stop}
            aria-label="Hentikan bacaan audio"
            className="btn-fcc-secondary py-1.5 text-xs sm:text-sm"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span className="max-sm:hidden">Stop</span>
          </button>
        )}

        {active ? (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#f1be32]/20 max-sm:sr-only px-2.5 py-1 text-xs font-semibold text-[#0a0a23] dark:text-[#f1be32]"
          >
            <Volume2 className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
            Sedang dibaca: {active.label}
          </span>
        ) : error ? (
          <span role="alert" className="text-xs font-medium text-[#a41c1c] dark:text-[#f87171]">
            {error}
          </span>
        ) : (
          <span className="hidden text-xs text-[#66667a] dark:text-[#9898aa] sm:inline">{hint}</span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-xs text-[#66667a] dark:text-[#9898aa] max-sm:sr-only">Kecepatan:</span>
        {[0.75, 0.85, 1].map((speed) => (
          <button
            key={speed}
            type="button"
            onClick={() => queue.changeRate(speed)}
            aria-pressed={rate === speed}
            className={`rounded-[4px] border px-2 py-1 text-xs font-semibold ${
              rate === speed
                ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
                : 'border-[#d0d0d5] text-[#3b3b4f] dark:border-[#3b3b4f] dark:text-[#d0d0d5]'
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>
    </div>
  );
}

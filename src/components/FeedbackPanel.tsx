import { CheckCircle2, XCircle } from 'lucide-react';

interface FeedbackPanelProps {
  status: 'correct' | 'incorrect';
  explanation: string;
  correctAnswerLabel?: string;
}

export function FeedbackPanel({
  status,
  explanation,
  correctAnswerLabel,
}: FeedbackPanelProps) {
  const isCorrect = status === 'correct';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-[4px] border-l-4 p-4 ${
        isCorrect
          ? 'border-[#1b7f3b] bg-[#1b7f3b]/10 text-[#0f5125] dark:bg-[#1b7f3b]/20 dark:text-[#c7f9d4]'
          : 'border-[#a41c1c] bg-[#a41c1c]/10 text-[#7f1212] dark:bg-[#a41c1c]/20 dark:text-[#ffd6d6]'
      }`}
    >
      <div className="flex items-start gap-3">
        {isCorrect ? (
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#1b7f3b] dark:text-[#4ade80]"
            aria-hidden="true"
          />
        ) : (
          <XCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#a41c1c] dark:text-[#f87171]"
            aria-hidden="true"
          />
        )}
        <div className="space-y-1.5 text-sm leading-relaxed">
          <p className="font-bold">
            {isCorrect ? '✓ Benar!' : '✗ Belum tepat. Silakan coba lagi.'}
          </p>
          <p className="text-[#1b1b32] dark:text-[#e8e8ed]">{explanation}</p>
          {!isCorrect && correctAnswerLabel && (
            <p className="text-sm font-semibold">
              Jawaban yang benar:{' '}
              <span dir="rtl" lang="ar" className="arabic-text text-lg">
                {correctAnswerLabel}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

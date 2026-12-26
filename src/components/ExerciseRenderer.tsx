import { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  isArabicPair,
  optionToKey,
  type ExerciseItem,
  type QuizOption,
} from '@/types/curriculum';
import { compareArabicInput, compareArabicInputWithHarakat } from '@/lib/normalizeArabic';
import { ArabicText } from './ArabicText';
import { FeedbackPanel } from './FeedbackPanel';

interface ExerciseRendererProps {
  exercise: ExerciseItem;
  onResult: (isCorrect: boolean) => void;
  onNext: () => void;
  isLastExercise: boolean;
  lastNextLabel?: string;
}

export function ExerciseRenderer({
  exercise,
  onResult,
  onNext,
  isLastExercise,
  lastNextLabel = 'Lanjut ke Kuis Penguasaan',
}: ExerciseRendererProps) {
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [textInput, setTextInput] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  // Reset local state whenever exercise changes
  useEffect(() => {
    setSelectedOption('');
    setTextInput('');
    setStatus('idle');
  }, [exercise.id]);

  const checkAnswer = () => {
    if (status === 'correct') {
      onNext();
      return;
    }

    let isCorrect = false;
    if (exercise.type === 'multiple-choice' || exercise.type === 'click-in-sentence') {
      if (!selectedOption) return;
      isCorrect = selectedOption === optionToKey(exercise.answer);
    } else if (exercise.type === 'text-input') {
      if (!textInput.trim()) return;
      const expected = optionToKey(exercise.answer);
      const candidates = [expected, ...(exercise.acceptedAnswers ?? [])];
      isCorrect = exercise.requireHarakat
        ? candidates.some((cand) => compareArabicInputWithHarakat(textInput, cand))
        : candidates.some((cand) => compareArabicInput(textInput, cand));
    }

    setStatus(isCorrect ? 'correct' : 'incorrect');
    onResult(isCorrect);
  };

  const handleRetry = () => {
    setStatus('idle');
    setSelectedOption('');
    setTextInput('');
  };

  // Keyboard shortcuts: 1-3 (or 1-4) to pick option, Enter to Check / Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';

      if (
        !isTyping &&
        exercise.type === 'multiple-choice' &&
        exercise.options &&
        status !== 'correct'
      ) {
        const num = Number(e.key);
        if (num >= 1 && num <= exercise.options.length) {
          e.preventDefault();
          setSelectedOption(optionToKey(exercise.options[num - 1]));
          if (status === 'incorrect') setStatus('idle');
        }
      }

      if (e.key === 'Enter') {
        if (status === 'correct') {
          e.preventDefault();
          onNext();
        } else if (
          (exercise.type === 'text-input' && textInput.trim()) ||
          (exercise.type !== 'text-input' && selectedOption)
        ) {
          e.preventDefault();
          checkAnswer();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exercise, selectedOption, textInput, status, onNext]);

  const canSubmit =
    exercise.type === 'text-input' ? textInput.trim().length > 0 : selectedOption.length > 0;

  return (
    <div className="space-y-5">
      {/* Multiple Choice Options */}
      {exercise.type === 'multiple-choice' && exercise.options && (
        <div role="radiogroup" aria-label="Pilihan jawaban" className="space-y-3">
          {exercise.options.map((opt: QuizOption, idx: number) => {
            const key = optionToKey(opt);
            const isSelected = selectedOption === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={status === 'correct'}
                onClick={() => {
                  setSelectedOption(key);
                  if (status === 'incorrect') setStatus('idle');
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-[4px] border px-4 py-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#f1be32] bg-[#f1be32]/15 text-[#0a0a23] dark:text-white'
                    : 'border-[#d0d0d5] bg-white hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:hover:border-[#f1be32]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <kbd className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#d0d0d5] bg-[#f5f6f7] font-mono text-xs font-bold text-[#3b3b4f] dark:border-[#3b3b4f] dark:bg-[#0a0a23] dark:text-[#d0d0d5]">
                    {idx + 1}
                  </kbd>
                  {isArabicPair(opt) ? (
                    <ArabicText text={opt} variant="body" />
                  ) : (
                    <span className="font-medium">{opt}</span>
                  )}
                </span>
                {isSelected && (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f1be32]" aria-hidden="true" />
                )}
              </button>
            );
          })}
          <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
            Pintasan keyboard: tekan <kbd className="rounded border px-1 font-mono">1</kbd>–
            <kbd className="rounded border px-1 font-mono">{exercise.options.length}</kbd> untuk
            memilih, <kbd className="rounded border px-1 font-mono">Enter</kbd> untuk Cek/Lanjut.
          </p>
        </div>
      )}

      {/* Click-in-sentence */}
      {exercise.type === 'click-in-sentence' && exercise.tokens && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
            Klik kata yang tepat pada kalimat di bawah ini:
          </p>
          <div
            dir="rtl"
            lang="ar"
            className="flex flex-wrap gap-2.5 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-4 dark:border-[#3b3b4f] dark:bg-[#0a0a23]"
          >
            {exercise.tokens.map((token, idx) => {
              const key = token.ar;
              const isSelected = selectedOption === key;
              return (
                <button
                  key={`${key}-${idx}`}
                  type="button"
                  disabled={status === 'correct'}
                  onClick={() => {
                    setSelectedOption(key);
                    if (status === 'incorrect') setStatus('idle');
                  }}
                  aria-pressed={isSelected}
                  className={`rounded-[4px] border px-3 py-1.5 transition-colors ${
                    isSelected
                      ? 'border-[#f1be32] bg-[#f1be32]/20 text-[#0a0a23] dark:text-white'
                      : 'border-transparent bg-white hover:border-[#f1be32] dark:bg-[#1b1b32]'
                  }`}
                >
                  <ArabicText text={token} variant="example" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Arabic text-input */}
      {exercise.type === 'text-input' && (
        <div className="space-y-2">
          <label
            htmlFor={`input-${exercise.id}`}
            className="block text-sm font-medium text-[#1b1b32] dark:text-[#d0d0d5]"
          >
            {exercise.requireHarakat
              ? 'Ketik jawaban dalam huruf Arab LENGKAP dengan harakat (bentuk tanpa harakat tidak diterima):'
              : 'Ketik jawaban dalam huruf Arab (tanpa harakat juga diterima):'}
          </label>
          <input
            id={`input-${exercise.id}`}
            type="text"
            dir="rtl"
            lang="ar"
            disabled={status === 'correct'}
            value={textInput}
            onChange={(e) => {
              setTextInput(e.target.value);
              if (status === 'incorrect') setStatus('idle');
            }}
            placeholder="اكتب الإجابة هنا..."
            className="arabic-input w-full rounded-[4px] border border-[#d0d0d5] bg-white px-4 py-3 text-[#0a0a23] focus:border-[#f1be32] focus:outline-none dark:border-[#3b3b4f] dark:bg-[#0a0a23] dark:text-white"
          />
          {exercise.hint && (
            <p className="text-xs text-[#66667a] dark:text-[#9898aa]">Petunjuk: {exercise.hint}</p>
          )}
        </div>
      )}

      {/* Feedback Panel */}
      {status !== 'idle' && (
        <FeedbackPanel
          status={status}
          explanation={exercise.explanation}
          correctAnswerLabel={optionToKey(exercise.answer)}
        />
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {status === 'idle' && (
          <button
            type="button"
            disabled={!canSubmit}
            onClick={checkAnswer}
            aria-label="Cek jawaban"
            className="btn-fcc-primary w-full sm:w-auto"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Cek Jawaban
          </button>
        )}

        {status === 'incorrect' && (
          <>
            <button
              type="button"
              onClick={handleRetry}
              aria-label="Coba lagi"
              className="btn-fcc-secondary w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Coba Lagi
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={checkAnswer}
              aria-label="Cek ulang jawaban"
              className="btn-fcc-primary w-full sm:w-auto"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Cek Ulang
            </button>
          </>
        )}

        {status === 'correct' && (
          <button
            type="button"
            onClick={onNext}
            aria-label={isLastExercise ? lastNextLabel : 'Lanjut ke latihan berikutnya'}
            className="btn-fcc-primary w-full sm:w-auto"
          >
            {isLastExercise ? lastNextLabel : 'Lanjut'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { getModuleById, getNextModule } from '@/data/curriculum';
import { useProgressStore, type ErrorLogEntry } from '@/store/progressStore';
import {
  isArabicPair,
  optionToKey,
  type QuizOption,
  type QuizQuestion,
} from '@/types/curriculum';
import { ArabicText } from '@/components/ArabicText';
import { CurriculumSidebar } from '@/components/CurriculumSidebar';
import { ProgressBar } from '@/components/ProgressBar';

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildAdaptiveQuizQuestions(
  moduleId: string,
  allQuestions: QuizQuestion[],
  questionCount: number,
  shuffleOptions: boolean,
  errorLog: ErrorLogEntry[]
): QuizQuestion[] {
  const count = Math.min(questionCount, allQuestions.length);
  const maxAdaptive = Math.floor(count * 0.3); // max 30% adaptive review

  const wrongIds = new Set(
    errorLog
      .filter((e) => e.moduleId === moduleId)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .map((e) => e.questionId)
  );

  const adaptivePool = allQuestions.filter((q) => wrongIds.has(q.id));
  const selectedAdaptive = shuffleArray(adaptivePool).slice(0, maxAdaptive);
  const selectedIds = new Set(selectedAdaptive.map((q) => q.id));

  const remainingPool = shuffleArray(
    allQuestions.filter((q) => !selectedIds.has(q.id))
  );
  const selected = shuffleArray([
    ...selectedAdaptive,
    ...remainingPool.slice(0, count - selectedAdaptive.length),
  ]);

  if (!shuffleOptions) return selected;
  return selected.map((q) => ({
    ...q,
    options: shuffleArray(q.options),
  }));
}

export default function Quiz() {
  const { moduleId = '' } = useParams();
  const module = getModuleById(moduleId);
  const isUnlocked = useProgressStore((s) => s.isModuleUnlocked(moduleId));
  const errorLog = useProgressStore((s) => s.errorLog);
  const recordQuizAttempt = useProgressStore((s) => s.recordQuizAttempt);

  const [attemptSeed, setAttemptSeed] = useState(0);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const questions = useMemo(() => {
    if (!module) return [];
    // attemptSeed forces reshuffle on retry
    void attemptSeed;
    return buildAdaptiveQuizQuestions(
      module.id,
      module.quiz.questions,
      module.quiz.questionCount,
      module.quiz.shuffleOptions,
      errorLog
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module?.id, attemptSeed]);

  if (!module || !isUnlocked) {
    return <Navigate to="/learn" replace />;
  }

  if (questions.length === 0) {
    return <Navigate to={`/learn/${module.id}/theory`} replace />;
  }

  const nextModule = getNextModule(module.id);
  const currentQuestion = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === questions.length;

  const handleSelect = (qId: string, opt: QuizOption) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionToKey(opt) }));
  };

  const handleSubmit = () => {
    let correctCount = 0;
    const wrongIds: string[] = [];

    for (const q of questions) {
      const userAns = answers[q.id];
      if (userAns === optionToKey(q.answer)) {
        correctCount++;
      } else {
        wrongIds.push(q.id);
      }
    }

    const score = correctCount / questions.length;
    const passed = score >= module.quiz.passScore;

    recordQuizAttempt(
      module.id,
      score,
      passed,
      wrongIds,
      correctCount,
      questions.length
    );
    setSubmitted(true);
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setAttemptSeed((s) => s + 1);
  };

  // Compute results when submitted
  const results = submitted
    ? questions.map((q) => {
        const userAns = answers[q.id];
        const expected = optionToKey(q.answer);
        return {
          question: q,
          userAns,
          expected,
          isCorrect: userAns === expected,
        };
      })
    : [];

  const correctCount = results.filter((r) => r.isCorrect).length;
  const scoreRatio = questions.length > 0 ? correctCount / questions.length : 0;
  const scorePercent = Math.round(scoreRatio * 100);
  const passed = scoreRatio >= module.quiz.passScore;
  const wrongResults = results.filter((r) => !r.isCorrect);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <div className="hidden lg:col-span-3 lg:block">
          <div className="card-fcc sticky top-24 p-4">
            <CurriculumSidebar module={module} activeStep="quiz" />
          </div>
        </div>

        {/* Main Quiz Area */}
        <div className="lg:col-span-9">
          {!submitted ? (
            <div className="card-fcc space-y-6 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d0d0d5] pb-4 dark:border-[#3b3b4f]">
                <div className="flex items-center gap-2">
                  <ClipboardCheck
                    className="h-5 w-5 text-[#f1be32]"
                    aria-hidden="true"
                  />
                  <h1 className="text-lg font-bold text-[#0a0a23] dark:text-white">
                    Kuis Penguasaan · Modul {module.number}
                  </h1>
                </div>
                <span className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
                  Syarat lulus: ≥ {Math.round(module.quiz.passScore * 100)}% · Tanpa
                  umpan balik sampai selesai
                </span>
              </div>

              <ProgressBar
                value={((currentIdx + 1) / questions.length) * 100}
                label={`Soal ${currentIdx + 1} dari ${questions.length}`}
                showPercentage
                thin
              />

              {/* Question Display */}
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                  Soal {currentIdx + 1} dari {questions.length}
                </p>
                <h2 className="text-lg font-bold text-[#0a0a23] dark:text-white sm:text-xl">
                  {currentQuestion.question}
                </h2>

                {currentQuestion.word && (
                  <div className="flex justify-center rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] px-6 py-8 dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
                    <ArabicText
                      text={currentQuestion.word}
                      variant="word"
                      speakable
                      className="text-[#0a0a23] dark:text-white"
                    />
                  </div>
                )}

                {currentQuestion.sentence && (
                  <div className="rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-5 text-right dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
                    <ArabicText
                      text={currentQuestion.sentence}
                      variant="example"
                      as="p"
                      speakable
                      className="text-[#0a0a23] dark:text-white"
                    />
                  </div>
                )}

                {/* Options */}
                <div
                  role="radiogroup"
                  aria-label={`Pilihan soal ${currentIdx + 1}`}
                  className="grid gap-3 sm:grid-cols-2"
                >
                  {currentQuestion.options.map((opt) => {
                    const key = optionToKey(opt);
                    const isSelected = answers[currentQuestion.id] === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleSelect(currentQuestion.id, opt)}
                        className={`flex items-center justify-between gap-3 rounded-[4px] border px-4 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#f1be32] bg-[#f1be32]/15 text-[#0a0a23] dark:text-white'
                            : 'border-[#d0d0d5] bg-white hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32]'
                        }`}
                      >
                        {isArabicPair(opt) ? (
                          <ArabicText
                            text={opt}
                            variant="body"
                            className="text-[#0a0a23] dark:text-white"
                          />
                        ) : (
                          <span className="font-medium">{opt}</span>
                        )}
                        {isSelected && (
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#f1be32]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question Number Navigation */}
              <div className="flex flex-wrap gap-1.5 border-t border-[#d0d0d5] pt-4 dark:border-[#3b3b4f]">
                {questions.map((q, idx) => {
                  const isAnswered = Boolean(answers[q.id]);
                  const isCurrent = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIdx(idx)}
                      aria-label={`Ke soal ${idx + 1}`}
                      className={`h-8 w-8 rounded-[4px] border text-xs font-bold transition-colors ${
                        isCurrent
                          ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
                          : isAnswered
                            ? 'border-[#1b7f3b] bg-[#1b7f3b]/15 text-[#1b7f3b] dark:text-[#4ade80]'
                            : 'border-[#d0d0d5] text-[#4a4a60] dark:border-[#3b3b4f] dark:text-[#b0b0be]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next / Submit */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="btn-fcc-secondary"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Sebelumnya
                </button>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                    }
                    className="btn-fcc-primary"
                  >
                    Soal Berikutnya
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!allAnswered}
                    onClick={handleSubmit}
                    className="btn-fcc-primary"
                  >
                    Selesai &amp; Nilai Kuis ({answeredCount}/{questions.length})
                  </button>
                )}
              </div>
            </div>
          ) : (
            /* Quiz Result View */
            <div className="space-y-6">
              <div
                className={`card-fcc border-l-4 p-6 ${
                  passed ? 'border-l-[#1b7f3b]' : 'border-l-[#a41c1c]'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      {passed ? (
                        <Award
                          className="h-6 w-6 text-[#1b7f3b] dark:text-[#4ade80]"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-6 w-6 text-[#a41c1c] dark:text-[#f87171]"
                          aria-hidden="true"
                        />
                      )}
                      <h1 className="text-xl font-extrabold text-[#0a0a23] dark:text-white">
                        {passed
                          ? `Selamat! Anda Lulus Modul ${module.number}`
                          : 'Belum Lulus. Silakan Ulangi Kuis.'}
                      </h1>
                    </div>
                    <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
                      Skor Anda: <strong>{scorePercent}%</strong> ({correctCount} dari{' '}
                      {questions.length} benar). Syarat lulus:{' '}
                      {Math.round(module.quiz.passScore * 100)}%.
                    </p>
                    {passed && nextModule && (
                      <p className="text-sm font-medium text-[#1b7f3b] dark:text-[#4ade80]">
                        ✓ Modul {nextModule.number} ({nextModule.title}) kini terbuka!
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRetry}
                      className="btn-fcc-secondary"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Ulangi Kuis
                    </button>
                    {passed && (
                      <Link to="/learn" className="btn-fcc-primary">
                        Kembali ke Kurikulum
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>

              {/* Wrong Questions Review */}
              {wrongResults.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-base font-bold text-[#0a0a23] dark:text-white">
                    Ulasan Soal yang Belum Tepat ({wrongResults.length})
                  </h2>
                  {wrongResults.map(({ question, userAns }) => (
                    <div
                      key={question.id}
                      className="card-fcc border-l-4 border-l-[#a41c1c] p-5"
                    >
                      <p className="font-semibold text-[#0a0a23] dark:text-white">
                        {question.question}
                      </p>
                      {question.word && (
                        <div className="my-2">
                          <ArabicText
                            text={question.word}
                            variant="example"
                            className="text-[#0a0a23] dark:text-white"
                          />
                        </div>
                      )}
                      <div className="mt-2 space-y-1 text-sm">
                        <p className="text-[#a41c1c] dark:text-[#f87171]">
                          ✗ Jawaban Anda:{' '}
                          {(() => {
                            const matchedOpt = question.options.find(
                              (opt) => optionToKey(opt) === userAns
                            );
                            if (matchedOpt && isArabicPair(matchedOpt)) {
                              return <ArabicText text={matchedOpt} variant="body" />;
                            }
                            return <strong>{userAns || '(kosong)'}</strong>;
                          })()}
                        </p>
                        <p className="text-[#1b7f3b] dark:text-[#4ade80]">
                          ✓ Jawaban Benar:{' '}
                          {isArabicPair(question.answer) ? (
                            <ArabicText text={question.answer} variant="body" />
                          ) : (
                            <strong>{question.answer}</strong>
                          )}
                        </p>
                        <p className="pt-1 text-[#4a4a60] dark:text-[#d0d0d5]">
                          {question.explanation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {wrongResults.length === 0 && (
                <div className="card-fcc flex items-center gap-3 p-5 text-[#1b7f3b] dark:text-[#4ade80]">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <p className="text-sm font-medium">
                    Sempurna! Semua jawaban Anda benar.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

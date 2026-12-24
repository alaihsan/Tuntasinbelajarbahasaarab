import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { getModuleById } from '@/data/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { ArabicText } from '@/components/ArabicText';
import { CurriculumSidebar } from '@/components/CurriculumSidebar';
import { ExerciseRenderer } from '@/components/ExerciseRenderer';
import { ProgressBar } from '@/components/ProgressBar';

export default function Exercise() {
  const { moduleId = '', exerciseId = '' } = useParams();
  const navigate = useNavigate();
  const module = getModuleById(moduleId);
  const isUnlocked = useProgressStore((s) => s.isModuleUnlocked(moduleId));
  const markExerciseResult = useProgressStore((s) => s.markExerciseResult);
  const [mobileTab, setMobileTab] = useState<'materi' | 'latihan' | 'progres'>('latihan');

  if (!module || !isUnlocked) {
    return <Navigate to="/learn" replace />;
  }

  const exerciseIndex = module.exercises.findIndex((e) => e.id === exerciseId);
  if (exerciseIndex === -1) {
    if (module.exercises.length > 0) {
      return (
        <Navigate
          to={`/learn/${module.id}/exercise/${module.exercises[0].id}`}
          replace
        />
      );
    }
    return <Navigate to={`/learn/${module.id}/theory`} replace />;
  }

  const exercise = module.exercises[exerciseIndex];
  const isLastExercise = exerciseIndex === module.exercises.length - 1;
  const stepPercent = Math.round(((exerciseIndex + 1) / module.exercises.length) * 100);

  const hasQuiz = module.quiz.questions.length > 0;

  const handleNext = () => {
    if (isLastExercise) {
      if (hasQuiz) {
        navigate(`/learn/${module.id}/quiz`);
      } else if (module.project) {
        navigate(`/learn/${module.id}/project`);
      } else {
        navigate('/learn');
      }
    } else {
      const nextEx = module.exercises[exerciseIndex + 1];
      navigate(`/learn/${module.id}/exercise/${nextEx.id}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Mobile 3-tab switcher: Materi / Latihan / Progres */}
      <div
        role="tablist"
        aria-label="Navigasi latihan mobile"
        className="mb-4 grid grid-cols-3 gap-1 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-1 dark:border-[#3b3b4f] dark:bg-[#1b1b32] lg:hidden"
      >
        {(
          [
            ['materi', 'Materi'],
            ['latihan', 'Latihan'],
            ['progres', 'Progres'],
          ] as const
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            role="tab"
            aria-selected={mobileTab === tabKey}
            onClick={() => setMobileTab(tabKey)}
            className={`rounded-[4px] px-2 py-2 text-sm font-semibold ${
              mobileTab === tabKey
                ? 'bg-[#f1be32] text-[#0a0a23]'
                : 'text-[#3b3b4f] dark:text-[#d0d0d5]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 3-Column freeCodeCamp-style Desktop Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Column 1 (Left): Curriculum Sidebar */}
        <div
          className={`lg:col-span-3 ${
            mobileTab === 'progres' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="card-fcc sticky top-24 p-4">
            <CurriculumSidebar module={module} activeStep={exercise.id} />
          </div>
        </div>

        {/* Column 2 (Center): Instruction + Arabic Word/Sentence */}
        <div
          className={`space-y-5 lg:col-span-5 ${
            mobileTab === 'materi' || mobileTab === 'latihan'
              ? 'block'
              : 'hidden lg:block'
          }`}
        >
          <div className="card-fcc space-y-5 p-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                <span>
                  Latihan {exerciseIndex + 1} dari {module.exercises.length}
                </span>
                <span>Modul {module.number}</span>
              </div>
              <ProgressBar
                value={stepPercent}
                label={`Latihan ${exerciseIndex + 1} dari ${module.exercises.length}`}
                thin
              />
            </div>

            <div className="space-y-4">
              <h1 className="flex items-start gap-2 text-lg font-bold text-[#0a0a23] dark:text-white sm:text-xl">
                <HelpCircle
                  className="mt-1 h-5 w-5 shrink-0 text-[#f1be32]"
                  aria-hidden="true"
                />
                <span>{exercise.question}</span>
              </h1>

              {exercise.word && (
                <div className="flex flex-col items-center justify-center rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] px-6 py-8 text-center dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
                  <ArabicText
                    text={exercise.word}
                    variant="word"
                    speakable
                    className="text-[#0a0a23] dark:text-white"
                  />
                </div>
              )}

              {exercise.sentence && (
                <div className="rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-5 text-right dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
                  <ArabicText
                    text={exercise.sentence}
                    variant="example"
                    as="p"
                    speakable
                    className="text-[#0a0a23] dark:text-white"
                  />
                </div>
              )}
            </div>

            {/* Quick theory reminder when mobile user taps "Materi" */}
            {mobileTab === 'materi' && module.theory.length > 0 && (
              <div className="space-y-3 border-t border-[#d0d0d5] pt-4 dark:border-[#3b3b4f] lg:hidden">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                  Ringkasan Teori Modul {module.number}
                </h2>
                {module.theory.map((t) => (
                  <div key={t.id} className="space-y-1 text-sm">
                    <p className="font-semibold text-[#0a0a23] dark:text-white">
                      {t.heading}
                    </p>
                    <p className="text-[#4a4a60] dark:text-[#b0b0be]">{t.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Column 3 (Right): Answer Panel */}
        <div
          className={`lg:col-span-4 ${
            mobileTab === 'latihan' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="card-fcc p-6">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#66667a] dark:text-[#9898aa]">
              Panel Jawaban
            </h2>
            <ExerciseRenderer
              exercise={exercise}
              onResult={(isCorrect) =>
                markExerciseResult(module.id, exercise.id, isCorrect)
              }
              onNext={handleNext}
              isLastExercise={isLastExercise}
              lastNextLabel={
                hasQuiz
                  ? 'Lanjut ke Kuis Penguasaan'
                  : module.project
                    ? 'Lanjut ke Proyek Akhir'
                    : 'Selesai'
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

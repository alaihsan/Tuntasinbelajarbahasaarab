import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Circle, ClipboardCheck, Newspaper } from 'lucide-react';
import type { CurriculumModule } from '@/types/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { ProgressBar } from './ProgressBar';

interface CurriculumSidebarProps {
  module: CurriculumModule;
  activeStep: 'theory' | 'quiz' | 'project' | string; // exerciseId when in exercise
}

export function CurriculumSidebar({ module, activeStep }: CurriculumSidebarProps) {
  const progress = useProgressStore((s) => s.getModuleProgress(module.id));

  const totalUnits =
    1 +
    module.exercises.length +
    (module.quiz.questions.length > 0 ? 1 : 0) +
    (module.project ? 1 : 0);

  const completedUnits =
    (progress.theoryCompleted ? 1 : 0) +
    progress.completedExercises.length +
    (progress.quizPassed ? 1 : 0) +
    (progress.projectPassed ? 1 : 0);

  const percent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const itemClass = (isActive: boolean) =>
    `flex items-center justify-between gap-2 rounded-[4px] border-l-4 px-3 py-2 text-sm transition-colors ${
      isActive
        ? 'border-[#f1be32] bg-[#f1be32]/15 font-semibold text-[#0a0a23] dark:text-white'
        : 'border-transparent text-[#3b3b4f] hover:bg-[#f5f6f7] dark:text-[#d0d0d5] dark:hover:bg-[#2a2a40]'
    }`;

  return (
    <aside aria-label="Daftar materi modul" className="space-y-4">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4a4a60] hover:text-[#0a0a23] dark:text-[#a8a8b8] dark:hover:text-[#f1be32]"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Semua Modul
      </Link>

      <div className="space-y-2 border-b border-[#d0d0d5] pb-3 dark:border-[#3b3b4f]">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
          Modul {module.number}
        </p>
        <h2 className="text-base font-bold text-[#0a0a23] dark:text-white">
          {module.title}
        </h2>
        <ProgressBar value={percent} label={`Progres Modul ${module.number}`} showPercentage thin />
      </div>

      <nav className="space-y-1">
        <Link to={`/learn/${module.id}/theory`} className={itemClass(activeStep === 'theory')}>
          <span className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            Teori Ringkas
          </span>
          {progress.theoryCompleted ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1b7f3b] dark:text-[#4ade80]" aria-label="Selesai" />
          ) : (
            <Circle className="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
          )}
        </Link>

        {module.exercises.length > 0 && (
          <div className="pt-2">
            <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-[#66667a] dark:text-[#9898aa]">
              Latihan ({progress.completedExercises.length}/{module.exercises.length})
            </p>
            <div className="space-y-0.5">
              {module.exercises.map((ex, idx) => {
                const done = progress.completedExercises.includes(ex.id);
                return (
                  <Link
                    key={ex.id}
                    to={`/learn/${module.id}/exercise/${ex.id}`}
                    className={itemClass(activeStep === ex.id)}
                  >
                    <span className="truncate">Latihan {idx + 1}</span>
                    {done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#1b7f3b] dark:text-[#4ade80]"
                        aria-label="Selesai"
                      />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {module.quiz.questions.length > 0 && (
          <div className="pt-2">
            <Link to={`/learn/${module.id}/quiz`} className={itemClass(activeStep === 'quiz')}>
              <span className="flex items-center gap-2">
                <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                Kuis Penguasaan
              </span>
              {progress.quizPassed ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#1b7f3b] dark:text-[#4ade80]"
                  aria-label="Lulus"
                />
              ) : (
                <Circle className="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
              )}
            </Link>
          </div>
        )}

        {module.project && (
          <div className="pt-1">
            <Link to={`/learn/${module.id}/project`} className={itemClass(activeStep === 'project')}>
              <span className="flex items-center gap-2">
                <Newspaper className="h-4 w-4 shrink-0" aria-hidden="true" />
                Proyek Berita
              </span>
              {progress.projectPassed ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#1b7f3b] dark:text-[#4ade80]"
                  aria-label="Lulus"
                />
              ) : (
                <Circle className="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
              )}
            </Link>
          </div>
        )}
      </nav>
    </aside>
  );
}

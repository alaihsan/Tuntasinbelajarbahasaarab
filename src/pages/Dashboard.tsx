import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Lock, PlayCircle } from 'lucide-react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { ProgressBar } from '@/components/ProgressBar';

export default function Dashboard() {
  const { isModuleUnlocked, getModuleProgress, getOverallCompletionPercent } =
    useProgressStore();
  const overallPercent = getOverallCompletionPercent();

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:py-10">
      <div className="space-y-3">
        <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
          Kurikulum freearabcamp
        </h1>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          Selesaikan setiap modul secara berurutan. Lulus kuis penguasaan (skor ≥ 70%)
          untuk membuka modul berikutnya.
        </p>
        <div className="card-fcc p-4">
          <ProgressBar
            value={overallPercent}
            label="Progres Kurikulum Utama"
            showPercentage
          />
        </div>
      </div>

      <div className="space-y-4">
        {CURRICULUM_MODULES.map((mod) => {
          const unlocked = isModuleUnlocked(mod.id);
          const prog = getModuleProgress(mod.id);
          const isCompleted = prog.completed;
          const isInProgress =
            unlocked &&
            !isCompleted &&
            (prog.theoryCompleted || prog.completedExercises.length > 0);
          const isActive = unlocked && !isCompleted;

          const totalExercises = mod.exercises.length;
          const doneExercises = prog.completedExercises.length;

          return (
            <article
              key={mod.id}
              className={`card-fcc relative overflow-hidden p-5 transition-colors ${
                isActive ? 'border-l-4 border-l-[#f1be32]' : ''
              } ${!unlocked ? 'opacity-70' : ''}`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                      Modul {mod.number}
                    </span>

                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#1b7f3b] px-2 py-0.5 text-xs font-semibold text-white">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ✓ Selesai
                      </span>
                    )}

                    {isInProgress && (
                      <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#f1be32]/20 px-2 py-0.5 text-xs font-semibold text-[#856404] dark:text-[#f1be32]">
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Sedang Dipelajari
                      </span>
                    )}

                    {!unlocked && (
                      <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#e5e6e8] px-2 py-0.5 text-xs font-semibold text-[#4a4a60] dark:bg-[#2a2a40] dark:text-[#a8a8b8]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Terkunci
                      </span>
                    )}

                    {mod.comingSoon && (
                      <span className="rounded-[4px] border border-[#d0d0d5] px-2 py-0.5 text-xs text-[#66667a] dark:border-[#3b3b4f] dark:text-[#9898aa]">
                        Materi segera hadir
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-[#0a0a23] dark:text-white">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
                    {mod.subtitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#66667a] dark:text-[#9898aa]">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />~
                      {mod.estimatedMinutes} menit
                    </span>
                    {totalExercises > 0 && (
                      <span>
                        Latihan: {doneExercises}/{totalExercises}
                      </span>
                    )}
                    {prog.bestQuizScore !== null && (
                      <span>
                        Skor Kuis Terbaik: {Math.round(prog.bestQuizScore * 100)}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="shrink-0">
                  {unlocked && !mod.comingSoon ? (
                    <Link
                      to={`/learn/${mod.id}/theory`}
                      aria-label={`Buka Modul ${mod.number}: ${mod.title}`}
                      className="btn-fcc-primary w-full sm:w-auto"
                    >
                      {isCompleted
                        ? 'Ulas Modul'
                        : isInProgress
                          ? 'Lanjutkan'
                          : 'Mulai Modul'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  ) : unlocked && mod.comingSoon ? (
                    <span className="inline-flex items-center rounded-[4px] border border-[#d0d0d5] px-4 py-2 text-xs font-medium text-[#66667a] dark:border-[#3b3b4f] dark:text-[#9898aa]">
                      Terbuka · Menunggu konten
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-label={`Modul ${mod.number} terkunci`}
                      className="btn-fcc-secondary w-full sm:w-auto"
                    >
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      Terkunci
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

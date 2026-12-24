import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Flame, RotateCcw, Target, Trash2 } from 'lucide-react';
import { CURRICULUM_MODULES } from '@/data/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { ProgressBar } from '@/components/ProgressBar';

export default function Progress() {
  const {
    modules,
    totalCorrectAnswers,
    totalAttempts,
    streakDays,
    badges,
    errorLog,
    getOverallCompletionPercent,
    resetProgress,
  } = useProgressStore();

  const [confirmOpen, setConfirmOpen] = useState(false);

  const overallPercent = getOverallCompletionPercent();
  const coreModules = CURRICULUM_MODULES.filter((m) => !m.optional);
  const completedCount = coreModules.filter((m) => modules[m.id]?.completed).length;
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrectAnswers / totalAttempts) * 100) : 0;

  const handleConfirmReset = () => {
    resetProgress();
    setConfirmOpen(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
            Progres Belajar
          </h1>
          <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
            Tersimpan otomatis di browser Anda (localStorage).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          aria-label="Reset semua progres belajar"
          className="inline-flex items-center gap-2 rounded-[4px] border border-[#a41c1c] px-3.5 py-2 text-sm font-semibold text-[#a41c1c] transition-colors hover:bg-[#a41c1c] hover:text-white dark:text-[#f87171] dark:hover:text-white"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Reset Progres
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card-fcc p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#66667a] dark:text-[#9898aa]">
            <CheckCircle2 className="h-4 w-4 text-[#1b7f3b] dark:text-[#4ade80]" />
            Modul Utama Selesai
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0a0a23] dark:text-white">
            {completedCount}/{coreModules.length}
          </p>
        </div>

        <div className="card-fcc p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#66667a] dark:text-[#9898aa]">
            <Target className="h-4 w-4 text-[#f1be32]" />
            Total Jawaban Benar
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0a0a23] dark:text-white">
            {totalCorrectAnswers}
          </p>
          <p className="mt-1 text-xs text-[#66667a] dark:text-[#9898aa]">
            Akurasi: {accuracy}% ({totalAttempts} percobaan)
          </p>
        </div>

        <div className="card-fcc p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#66667a] dark:text-[#9898aa]">
            <Flame className="h-4 w-4 text-[#f1be32]" />
            Streak Harian
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0a0a23] dark:text-white">
            {streakDays} hari
          </p>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="card-fcc space-y-4 p-6">
        <ProgressBar
          value={overallPercent}
          label="Penyelesaian Kurikulum Utama"
          showPercentage
        />

        <div className="divide-y divide-[#d0d0d5] dark:divide-[#3b3b4f]">
          {CURRICULUM_MODULES.map((mod) => {
            const p = modules[mod.id];
            return (
              <div
                key={mod.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <div>
                  <span className="font-semibold text-[#0a0a23] dark:text-white">
                    Modul {mod.number}: {mod.title}
                  </span>
                  {p?.bestQuizScore !== undefined && p?.bestQuizScore !== null && (
                    <span className="ml-2 text-xs text-[#66667a] dark:text-[#9898aa]">
                      (Kuis terbaik: {Math.round(p.bestQuizScore * 100)}%)
                    </span>
                  )}
                </div>
                {p?.completed ? (
                  <span className="rounded-[4px] bg-[#1b7f3b] px-2 py-0.5 text-xs font-semibold text-white">
                    ✓ Selesai
                  </span>
                ) : (
                  <span className="text-xs text-[#66667a] dark:text-[#9898aa]">
                    Belum selesai
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Badges & Adaptive Review */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card-fcc space-y-3 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0a0a23] dark:text-white">
            <Award className="h-5 w-5 text-[#f1be32]" aria-hidden="true" />
            Lencana Diraih
          </h2>
          {badges.length === 0 ? (
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              Belum ada lencana. Selesaikan Proyek Akhir Modul 6 untuk meraih lencana
              &ldquo;Pembaca Berita&rdquo;.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#f1be32] px-3 py-1 text-xs font-bold text-[#0a0a23]"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="card-fcc space-y-3 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#0a0a23] dark:text-white">
            <RotateCcw className="h-5 w-5 text-[#f1be32]" aria-hidden="true" />
            Catatan Soal Adaptif
          </h2>
          <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
            Terdapat <strong>{errorLog.length}</strong> soal yang pernah salah. Soal-soal
            ini diprioritaskan muncul ulang (maks. 30%) di kuis berikutnya untuk
            memperkuat ingatan Anda.
          </p>
          <Link to="/learn" className="btn-fcc-secondary text-xs">
            Lanjut Belajar
          </Link>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="card-fcc w-full max-w-md space-y-4 p-6">
            <h2
              id="reset-dialog-title"
              className="text-lg font-bold text-[#0a0a23] dark:text-white"
            >
              Reset Semua Progres?
            </h2>
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              Tindakan ini akan menghapus seluruh progres modul, skor kuis, streak, dan
              catatan latihan Anda, lalu mengembalikan hanya Modul 1 yang terbuka.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="btn-fcc-secondary"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex items-center gap-2 rounded-[4px] bg-[#a41c1c] px-4 py-2 text-sm font-semibold text-white hover:bg-[#891616]"
              >
                Ya, Reset Progres
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { getModuleById } from '@/data/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { ArabicText } from '@/components/ArabicText';
import { CurriculumSidebar } from '@/components/CurriculumSidebar';

/** Chapters of the full theory book that go deeper into each module's topic. */
const DEEPER: Record<string, { id: string; judul: string }[]> = {
  m1: [
    { id: 'harakat', judul: 'Harakat, tanwin, sukun, tasydid' },
    { id: 'isim-fiil-harf', judul: 'Tiga jenis kata' },
  ],
  m2: [
    { id: 'tashrif-madhi', judul: "Tashrif fi'il madhi" },
    { id: 'tashrif-mudhari', judul: "Tashrif fi'il mudhari'" },
    { id: 'amr', judul: 'Perintah dan larangan' },
  ],
  m3: [
    { id: 'akar-wazan', judul: 'Akar dan pola' },
    { id: 'fail-maful', judul: "Isim fa'il dan isim maf'ul" },
    { id: 'mashdar', judul: 'Mashdar' },
  ],
  m4: [{ id: 'majhul', judul: 'Kalimat pasif' }],
  m5: [
    { id: 'inna', judul: 'Inna dan saudaranya' },
    { id: 'irab-mudhari', judul: "I'rab kata kerja mudhari'" },
    { id: 'transisi', judul: 'Kata penghubung gagasan' },
  ],
  m6: [
    { id: 'mengurai-kalimat', judul: 'Mengurai kalimat sampai akarnya' },
    { id: 'bahasa-berita', judul: 'Ciri bahasa berita' },
  ],
};

export default function Theory() {
  const { moduleId = '' } = useParams();
  const module = getModuleById(moduleId);
  const isUnlocked = useProgressStore((s) => s.isModuleUnlocked(moduleId));
  const markTheoryCompleted = useProgressStore((s) => s.markTheoryCompleted);
  const [mobileTab, setMobileTab] = useState<'materi' | 'progres'>('materi');

  useEffect(() => {
    if (module && isUnlocked && !module.comingSoon) {
      markTheoryCompleted(module.id);
    }
  }, [module, isUnlocked, markTheoryCompleted]);

  if (!module || !isUnlocked) {
    return <Navigate to="/learn" replace />;
  }

  if (module.comingSoon || module.theory.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="card-fcc space-y-4 p-8">
          <h1 className="text-xl font-bold text-[#0a0a23] dark:text-white">
            Modul {module.number}: {module.title}
          </h1>
          <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
            Materi untuk modul ini sedang disiapkan. Silakan kembali ke daftar kurikulum.
          </p>
          <Link to="/learn" className="btn-fcc-primary">
            Kembali ke Kurikulum
          </Link>
        </div>
      </div>
    );
  }

  const firstExercise = module.exercises[0];
  const deeper = DEEPER[module.id] ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Mobile tabs */}
      <div
        role="tablist"
        aria-label="Navigasi tampilan mobile"
        className="mb-4 grid grid-cols-2 gap-1 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-1 dark:border-[#3b3b4f] dark:bg-[#1b1b32] lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'materi'}
          onClick={() => setMobileTab('materi')}
          className={`rounded-[4px] px-3 py-2 text-sm font-semibold ${
            mobileTab === 'materi'
              ? 'bg-[#f1be32] text-[#0a0a23]'
              : 'text-[#3b3b4f] dark:text-[#d0d0d5]'
          }`}
        >
          Materi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'progres'}
          onClick={() => setMobileTab('progres')}
          className={`rounded-[4px] px-3 py-2 text-sm font-semibold ${
            mobileTab === 'progres'
              ? 'bg-[#f1be32] text-[#0a0a23]'
              : 'text-[#3b3b4f] dark:text-[#d0d0d5]'
          }`}
        >
          Progres
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Sidebar */}
        <div
          className={`lg:col-span-3 ${mobileTab === 'progres' ? 'block' : 'hidden lg:block'}`}
        >
          <div className="card-fcc sticky top-24 p-4">
            <CurriculumSidebar module={module} activeStep="theory" />
          </div>
        </div>

        {/* Center Theory Content */}
        <div
          className={`space-y-6 lg:col-span-6 ${
            mobileTab === 'materi' ? 'block' : 'hidden lg:block'
          }`}
        >
          <header className="space-y-2 border-b border-[#d0d0d5] pb-4 dark:border-[#3b3b4f]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Teori · Modul {module.number}
            </div>
            <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
              {module.title}
            </h1>
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              {module.subtitle}
            </p>
          </header>

          <div className="space-y-6">
            {module.theory.map((section, idx) => (
              <section
                key={section.id}
                className="card-fcc space-y-4 p-5 sm:p-6"
              >
                <h2 className="text-lg font-bold text-[#0a0a23] dark:text-white">
                  {idx + 1}. {section.heading}
                </h2>
                <p className="leading-relaxed text-[#2b2b3d] dark:text-[#d0d0d5]">
                  {section.body}
                </p>

                {section.examples.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {section.examples.map((ex, exIdx) => (
                      <div
                        key={`${section.id}-ex-${exIdx}`}
                        className="flex items-center justify-between gap-3 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] px-4 py-3 dark:border-[#3b3b4f] dark:bg-[#0a0a23]"
                      >
                        <span className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
                          {ex.id}
                        </span>
                        <ArabicText
                          text={ex}
                          variant="example"
                          speakable
                          className="text-[#0a0a23] dark:text-white"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Mobile/bottom CTA */}
          {firstExercise && (
            <div className="flex justify-end pt-2">
              <Link
                to={`/learn/${module.id}/exercise/${firstExercise.id}`}
                className="btn-fcc-primary w-full sm:w-auto"
              >
                Lanjut ke Latihan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>

        {/* Right Summary / Action Panel */}
        <div
          className={`lg:col-span-3 ${mobileTab === 'materi' ? 'block' : 'hidden lg:block'}`}
        >
          <div className="card-fcc sticky top-24 space-y-4 border-l-4 border-l-[#f1be32] p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#1b7f3b] dark:text-[#4ade80]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Siap Berlatih
            </div>
            <p className="text-sm leading-relaxed text-[#4a4a60] dark:text-[#b0b0be]">
              Setelah membaca teori di samping, uji pemahaman Anda melalui{' '}
              <strong>{module.exercises.length} latihan interaktif</strong>
              {module.quiz.questions.length > 0 ? (
                <>
                  {' '}
                  dan <strong>kuis {module.quiz.questionCount} soal</strong>.
                </>
              ) : module.project ? (
                <>
                  {' '}
                  lalu lanjut ke <strong>proyek akhir membaca contoh berita</strong>.
                </>
              ) : (
                '.'
              )}
            </p>
            <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
              Tips: gunakan tombol <strong>Harakat: ON/OFF</strong> di header untuk
              melatih mata membaca teks Arab gundul seperti di koran berita.
            </p>
            {firstExercise && (
              <Link
                to={`/learn/${module.id}/exercise/${firstExercise.id}`}
                className="btn-fcc-primary w-full"
              >
                Lanjut ke Latihan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            {deeper.length > 0 && (
              <div className="space-y-1.5 border-t border-[#d0d0d5] pt-4 text-sm dark:border-[#3b3b4f]">
                <p className="font-bold text-[#0a0a23] dark:text-white">Pelajari lebih dalam</p>
                <ul className="space-y-1">
                  {deeper.map((bab) => (
                    <li key={bab.id}>
                      <Link
                        to={`/materi/${bab.id}`}
                        className="text-[#3b3b4f] underline hover:text-[#0a0a23] dark:text-[#d0d0d5] dark:hover:text-white"
                      >
                        {bab.judul}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

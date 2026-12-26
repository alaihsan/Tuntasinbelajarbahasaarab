import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Keyboard, Newspaper } from 'lucide-react';
import { ArabicText } from '@/components/ArabicText';
import { CURRICULUM_MODULES } from '@/data/curriculum';

export default function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:py-16">
      {/* Hero */}
      <section className="space-y-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#856404] dark:text-[#f1be32]">
          Latihan Membaca Bahasa Arab
        </p>

        <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-[#0a0a23] dark:text-white sm:text-5xl">
          Belajar Bahasa Arab untuk{' '}
          <span className="underline decoration-[#f1be32] decoration-4 underline-offset-4">
            Membaca Berita
          </span>
        </h1>

        <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#4a4a60] dark:text-[#d0d0d5] sm:text-lg">
          Pelajari struktur kalimat berita berbahasa Arab secara bertahap, mulai dari
          membedakan <strong>Isim, Fi&apos;il, dan Harf</strong> sampai berlatih membaca
          teks berita utuh langsung di browser.
        </p>

        {/* Live Arabic sample card */}
        <div className="card-fcc mx-auto max-w-2xl border-l-4 border-l-[#f1be32] p-6 text-center">
          <p className="mb-2 text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
            Contoh kalimat latihan (fiktif, bukan berita nyata)
          </p>
          <ArabicText
            text={{
              ar: 'مَجْلِسُ الْوُزَرَاءِ يُنَاقِشُ خُطَّةً جَدِيدَةً لِتَطْوِيرِ النَّقْلِ الْعَامِّ',
              ar_no_harakat: 'مجلس الوزراء يناقش خطة جديدة لتطوير النقل العام',
            }}
            variant="example"
            as="p"
            speakable
            className="text-[#0a0a23] dark:text-white"
          />
          <p className="mt-2 text-sm text-[#4a4a60] dark:text-[#b0b0be]">
            &ldquo;Dewan Menteri membahas rencana baru pengembangan transportasi umum.&rdquo;
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/learn" className="btn-fcc-primary px-6 py-3 text-base">
            Mulai Belajar
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link to="/materi" className="btn-fcc-secondary px-6 py-3 text-base">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Materi Lengkap
          </Link>
          <Link to="/berita" className="btn-fcc-secondary px-6 py-3 text-base">
            <Newspaper className="h-4 w-4" aria-hidden="true" />
            Baca Berita & Dialog
          </Link>
        </div>
      </section>

      {/* Feature Highlights */}
      <section aria-label="Ringkasan Metode Belajar" className="mt-16 grid gap-4 sm:grid-cols-3">
        <div className="card-fcc p-5">
          <BookOpen className="mb-3 h-6 w-6 text-[#f1be32]" aria-hidden="true" />
          <h2 className="mb-1.5 text-base font-bold text-[#0a0a23] dark:text-white">
            Teori Lengkap
          </h2>
          <p className="text-sm leading-relaxed text-[#4a4a60] dark:text-[#b0b0be]">
            70 bab pendek dari huruf pertama sampai membaca koran, dijelaskan dengan bahasa dan
            perumpamaan sehari-hari.
          </p>
        </div>

        <div className="card-fcc p-5">
          <CheckCircle2
            className="mb-3 h-6 w-6 text-[#1b7f3b] dark:text-[#4ade80]"
            aria-hidden="true"
          />
          <h2 className="mb-1.5 text-base font-bold text-[#0a0a23] dark:text-white">
            Latihan Langsung
          </h2>
          <p className="text-sm leading-relaxed text-[#4a4a60] dark:text-[#b0b0be]">
            Setiap jawaban langsung menampilkan penjelasan kaidahnya dan bisa diulang kapan
            saja tanpa penalti.
          </p>
        </div>

        <div className="card-fcc p-5">
          <Keyboard className="mb-3 h-6 w-6 text-[#f1be32]" aria-hidden="true" />
          <h2 className="mb-1.5 text-base font-bold text-[#0a0a23] dark:text-white">
            Praktis di Browser
          </h2>
          <p className="text-sm leading-relaxed text-[#4a4a60] dark:text-[#b0b0be]">
            Mendukung pintasan keyboard (<kbd className="font-mono">1-3</kbd>,{' '}
            <kbd className="font-mono">Enter</kbd>), tombol harakat, mode gelap/terang,
            dan penyimpanan progres lokal.
          </p>
        </div>
      </section>

      {/* Curriculum Overview */}
      <section aria-label="Daftar Modul" className="mt-16 space-y-4">
        <h2 className="text-xl font-bold text-[#0a0a23] dark:text-white">
          Daftar Modul ({CURRICULUM_MODULES.length} Modul)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {CURRICULUM_MODULES.map((mod) => (
            <div
              key={mod.id}
              className="card-fcc flex items-start justify-between gap-3 p-4"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                  Modul {mod.number} {mod.optional ? '· Opsional' : ''}
                </p>
                <h3 className="font-bold text-[#0a0a23] dark:text-white">{mod.title}</h3>
                <p className="mt-1 text-xs text-[#4a4a60] dark:text-[#b0b0be]">
                  {mod.subtitle}
                </p>
              </div>
              <span className="shrink-0 rounded-[4px] bg-[#f5f6f7] px-2 py-1 text-xs font-medium text-[#3b3b4f] dark:bg-[#0a0a23] dark:text-[#d0d0d5]">
                ~{mod.estimatedMinutes} mnt
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

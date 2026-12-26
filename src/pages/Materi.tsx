import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Search } from 'lucide-react';
import { ArabicText } from '@/components/ArabicText';
import { ProgressBar } from '@/components/ProgressBar';
import { MATERI, SEMUA_BAB } from '@/lib/materi';
import { useMateriStore } from '@/store/materiStore';

/** Table of contents of the full theory book. */
export default function Materi() {
  const paham = useMateriStore((s) => s.paham);
  const [query, setQuery] = useState('');

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const parts = MATERI.map((bagian) => ({
    ...bagian,
    bab: bagian.bab.filter((bab) => {
      const text =
        `${bab.judul} ${bab.arab.ar} ${bab.arab.ar_no_harakat} ${bab.inti} ${bab.bagian.map((b) => b.judul).join(' ')}`.toLowerCase();
      return words.every((word) => text.includes(word));
    }),
  })).filter((bagian) => bagian.bab.length > 0);

  const done = SEMUA_BAB.filter(({ bab }) => paham[bab.id]).length;
  const next = SEMUA_BAB.find(({ bab }) => !paham[bab.id]);
  const numberOf = (id: string) => SEMUA_BAB.findIndex(({ bab }) => bab.id === id) + 1;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
          Materi Lengkap
        </h1>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          Teori bahasa Arab dari huruf pertama sampai membaca koran: {SEMUA_BAB.length} bab pendek
          dalam {MATERI.length} bagian. Boleh dibaca berurutan, boleh langsung ke bab yang Anda
          butuhkan.
        </p>
      </div>

      <div className="card-fcc flex flex-wrap items-center gap-4 border-l-4 border-l-[#f1be32] p-4">
        <div className="min-w-[12rem] flex-1">
          <ProgressBar
            value={Math.round((done / SEMUA_BAB.length) * 100)}
            label={`${done} dari ${SEMUA_BAB.length} bab sudah dipahami`}
            showPercentage
            thin
          />
        </div>
        {next && (
          <Link to={`/materi/${next.bab.id}`} className="btn-fcc-primary text-sm">
            {done === 0 ? 'Mulai dari bab 1' : `Lanjut: ${next.bab.judul}`}
          </Link>
        )}
      </div>

      <label className="relative block">
        <span className="sr-only">Cari bab</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66667a] dark:text-[#9898aa]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari bab, misalnya: jamak, idhafah, angka"
          className="w-full rounded-[4px] border border-[#d0d0d5] bg-white py-2.5 pl-9 pr-3 text-sm text-[#0a0a23] focus:border-[#f1be32] focus:outline-none dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-white"
        />
      </label>

      {parts.length === 0 && (
        <p role="status" className="card-fcc p-6 text-center text-sm">
          Tidak ada bab yang cocok dengan &ldquo;{query}&rdquo;.
        </p>
      )}

      {parts.map((bagian) => (
        <section
          key={bagian.nomor}
          aria-labelledby={`bagian-${bagian.nomor}`}
          className="card-fcc overflow-hidden"
        >
          <header className="border-b border-[#d0d0d5] bg-[#f5f6f7] px-4 py-3 dark:border-[#3b3b4f] dark:bg-[#0a0a23] sm:px-5">
            <h2
              id={`bagian-${bagian.nomor}`}
              className="text-base font-bold text-[#0a0a23] dark:text-white sm:text-lg"
            >
              Bagian {bagian.nomor}. {bagian.judul}
            </h2>
            <p className="text-xs text-[#66667a] dark:text-[#9898aa]">{bagian.ket}</p>
          </header>
          <ol className="divide-y divide-[#e5e6e8] dark:divide-[#2a2a40]">
            {bagian.bab.map((bab) => (
              <li key={bab.id}>
                <Link
                  to={`/materi/${bab.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#f1be32]/10 focus-visible:bg-[#f1be32]/10 sm:px-5"
                >
                  {paham[bab.id] ? (
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-[#1b7f3b] dark:text-[#4ade80]"
                      aria-label="Sudah dipahami"
                    />
                  ) : (
                    <Circle
                      className="h-5 w-5 shrink-0 text-[#b0b0be] dark:text-[#4a4a60]"
                      aria-label="Belum dipahami"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#0a0a23] dark:text-white sm:text-base">
                      {numberOf(bab.id)}. {bab.judul}
                    </span>
                    <span className="block text-xs leading-relaxed text-[#66667a] dark:text-[#9898aa] sm:text-sm">
                      {bab.inti}
                    </span>
                  </span>
                  <ArabicText
                    text={bab.arab}
                    className="hidden shrink-0 text-right text-[#856404] dark:text-[#f1be32] md:block"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}

      <p className="text-xs leading-relaxed text-[#66667a] dark:text-[#9898aa]">
        Materi ini ditulis AI dan belum diperiksa ahli bahasa Arab. Untuk hal yang penting, cocokkan
        dengan guru atau kitab nahwu dan sharaf.
      </p>
    </div>
  );
}

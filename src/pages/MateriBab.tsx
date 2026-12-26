import { Fragment, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react';
import { ArabicText } from '@/components/ArabicText';
import { SEMUA_BAB, type Bab, type Blok, type Sel, type Soal, type TeksArab } from '@/lib/materi';
import { useMateriStore } from '@/store/materiStore';
import { useSettingsStore } from '@/store/settingsStore';

const ARABIC_RUN = /([\u0600-\u06ff]+(?:[\s]+[\u0600-\u06ff]+)*)/;

/** Indonesian text with Arabic words in it: gives the Arabic its own font, size and direction. */
function Campuran({ children }: { children: string }) {
  return (
    <>
      {children.split(ARABIC_RUN).map((part, i) =>
        i % 2 ? (
          <span key={i} dir="rtl" lang="ar" className="font-arabic text-[1.25em] leading-normal">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

function Arab({ text, className = '' }: { text: TeksArab; className?: string }) {
  return (
    <ArabicText
      text={text}
      speakable={text.suara !== null}
      audioFile={text.suara ? `materi/${text.suara}` : undefined}
      className={`text-[#0a0a23] dark:text-white ${className}`}
    />
  );
}

function IsiSel({ sel }: { sel: Sel }) {
  return typeof sel === 'string' ? <Campuran>{sel}</Campuran> : <Arab text={sel} />;
}

function IsiBlok({ blok }: { blok: Blok }) {
  switch (blok.jenis) {
    case 'teks':
      return (
        <p className="leading-relaxed text-[#2b2b3d] dark:text-[#d0d0d5]">
          <Campuran>{blok.teks}</Campuran>
        </p>
      );
    case 'langkah':
      return (
        <ol className="list-decimal space-y-1.5 pl-5 leading-relaxed text-[#2b2b3d] dark:text-[#d0d0d5]">
          {blok.butir.map((butir) => (
            <li key={butir}>
              <Campuran>{butir}</Campuran>
            </li>
          ))}
        </ol>
      );
    case 'contoh':
      return (
        <ul className="grid gap-2 sm:grid-cols-2">
          {blok.butir.map((contoh, i) => (
            <li
              key={i}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] px-3 py-2 dark:border-[#3b3b4f] dark:bg-[#0a0a23]"
            >
              <span className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
                <Campuran>{contoh.arti}</Campuran>
              </span>
              <span className="ml-auto text-right">
                <Arab text={contoh} />
              </span>
            </li>
          ))}
        </ul>
      );
    case 'tabel':
      return (
        <div
          className="overflow-x-auto rounded-[4px] border border-[#d0d0d5] dark:border-[#3b3b4f]"
          tabIndex={0}
          role="region"
          aria-label={`Tabel: ${blok.kepala.join(', ')}`}
        >
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#f5f6f7] dark:bg-[#0a0a23]">
                {blok.kepala.map((kepala, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="whitespace-nowrap border-b border-[#d0d0d5] px-3 py-2 text-xs font-bold text-[#3b3b4f] dark:border-[#3b3b4f] dark:text-[#d0d0d5]"
                  >
                    {kepala}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {blok.baris.map((baris, r) => (
                <tr
                  key={r}
                  className="border-b border-[#e5e6e8] last:border-b-0 dark:border-[#2a2a40]"
                >
                  {baris.map((sel, c) => (
                    <td
                      key={c}
                      className={`px-3 py-1.5 align-middle text-[#2b2b3d] dark:text-[#d0d0d5] ${
                        typeof sel === 'string'
                          ? 'min-w-[6.5rem]'
                          : sel.ar_no_harakat.length > 24
                            ? 'min-w-[14rem]'
                            : 'whitespace-nowrap'
                      }`}
                    >
                      <IsiSel sel={sel} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function KartuSoal({ soal, nomor }: { soal: Soal; nomor: number }) {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === soal.jawaban;
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold text-[#0a0a23] dark:text-white">
        {nomor}. <Campuran>{soal.tanya}</Campuran>
      </legend>
      <div className="flex flex-wrap gap-2">
        {soal.pilihan.map((pilihan) => (
          <button
            key={pilihan}
            type="button"
            aria-pressed={picked === pilihan}
            onClick={() => setPicked(pilihan)}
            className={`rounded-[4px] border px-3 py-1.5 text-sm transition-colors ${
              picked === pilihan
                ? correct
                  ? 'border-[#1b7f3b] bg-[#1b7f3b]/15 font-semibold text-[#0a0a23] dark:border-[#4ade80] dark:text-white'
                  : 'border-[#a41c1c] bg-[#a41c1c]/10 text-[#0a0a23] dark:border-[#f87171] dark:text-white'
                : 'border-[#d0d0d5] text-[#1b1b32] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:text-[#d0d0d5]'
            }`}
          >
            <Campuran>{pilihan}</Campuran>
          </button>
        ))}
      </div>
      <p role="status" className="text-sm leading-relaxed text-[#3b3b4f] dark:text-[#c8c8d4]">
        {picked && (
          <>
            <strong
              className={
                correct
                  ? 'text-[#1b7f3b] dark:text-[#4ade80]'
                  : 'text-[#a41c1c] dark:text-[#f87171]'
              }
            >
              {correct ? 'Benar. ' : 'Belum tepat. '}
            </strong>
            {correct ? <Campuran>{soal.alasan}</Campuran> : 'Baca lagi bagian di atas, lalu coba lagi.'}
          </>
        )}
      </p>
    </fieldset>
  );
}

function IsiBab({ bab }: { bab: Bab }) {
  const index = SEMUA_BAB.findIndex((item) => item.bab.id === bab.id);
  const { bagian } = SEMUA_BAB[index];
  const previous = SEMUA_BAB[index - 1]?.bab;
  const next = SEMUA_BAB[index + 1]?.bab;
  const paham = useMateriStore((s) => Boolean(s.paham[bab.id]));
  const toggle = useMateriStore((s) => s.toggle);
  const showHarakat = useSettingsStore((s) => s.showHarakat);
  const setShowHarakat = useSettingsStore((s) => s.setShowHarakat);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-10">
      <Link
        to="/materi"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3b3b4f] hover:underline dark:text-[#d0d0d5]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Daftar materi
      </Link>

      <header className="space-y-2">
        <p className="text-xs font-bold text-[#856404] dark:text-[#f1be32]">
          Bagian {bagian.nomor}: {bagian.judul} · Bab {index + 1} dari {SEMUA_BAB.length}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
            {bab.judul}
          </h1>
          <Arab text={bab.arab} className="font-bold" />
        </div>
      </header>

      {!showHarakat && (
        <div
          role="note"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#f1be32] bg-[#f1be32]/10 p-3 text-sm"
        >
          Harakat sedang disembunyikan. Materi ini lebih mudah dipahami dengan harakat.
          <button
            type="button"
            onClick={() => setShowHarakat(true)}
            className="btn-fcc-secondary py-1.5 text-xs"
          >
            Tampilkan harakat
          </button>
        </div>
      )}

      <div className="card-fcc space-y-3 border-l-4 border-l-[#f1be32] p-5">
        <p className="text-base font-semibold leading-relaxed text-[#0a0a23] dark:text-white sm:text-lg">
          <Campuran>{bab.inti}</Campuran>
        </p>
        <p className="flex items-start gap-2 text-sm leading-relaxed text-[#4a4a60] dark:text-[#b0b0be]">
          <Lightbulb
            className="mt-0.5 h-4 w-4 shrink-0 text-[#856404] dark:text-[#f1be32]"
            aria-hidden="true"
          />
          <span>
            <Campuran>{bab.ibarat}</Campuran>
          </span>
        </p>
      </div>

      {bab.bagian.map((sub) => (
        <section key={sub.judul} className="card-fcc space-y-4 p-4 sm:p-6">
          <h2 className="text-lg font-bold text-[#0a0a23] dark:text-white">
            <Campuran>{sub.judul}</Campuran>
          </h2>
          {sub.isi.map((blok, i) => (
            <IsiBlok key={i} blok={blok} />
          ))}
        </section>
      ))}

      <section className="card-fcc space-y-2 border-l-4 border-l-[#a41c1c] p-4 dark:border-l-[#f87171] sm:p-5">
        <h2 className="flex items-center gap-2 text-base font-bold text-[#0a0a23] dark:text-white">
          <AlertTriangle
            className="h-4 w-4 text-[#a41c1c] dark:text-[#f87171]"
            aria-hidden="true"
          />
          Jangan sampai keliru
        </h2>
        {bab.awas.map((awas) => (
          <p key={awas} className="text-sm leading-relaxed text-[#2b2b3d] dark:text-[#d0d0d5]">
            <Campuran>{awas}</Campuran>
          </p>
        ))}
      </section>

      <section className="card-fcc space-y-5 p-4 sm:p-6">
        <h2 className="text-lg font-bold text-[#0a0a23] dark:text-white">Cek paham</h2>
        {bab.soal.map((soal, i) => (
          <KartuSoal key={soal.tanya} soal={soal} nomor={i + 1} />
        ))}
      </section>

      <button
        type="button"
        aria-pressed={paham}
        onClick={() => toggle(bab.id)}
        className={`${paham ? 'btn-fcc-secondary' : 'btn-fcc-primary'} w-full`}
      >
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        {paham ? 'Sudah dipahami (tekan untuk membatalkan)' : 'Saya sudah paham bab ini'}
      </button>

      <nav aria-label="Bab lain" className="flex flex-wrap justify-between gap-3">
        {previous ? (
          <Link to={`/materi/${previous.id}`} className="btn-fcc-secondary text-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {previous.judul}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/materi/${next.id}`} className="btn-fcc-secondary text-sm">
            {next.judul}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}

export default function MateriBab() {
  const { id } = useParams();
  const found = SEMUA_BAB.find((item) => item.bab.id === id);
  // The key gives every chapter fresh quiz answers and stops the previous chapter's sound.
  return found ? <IsiBab key={id} bab={found.bab} /> : <Navigate to="/materi" replace />;
}

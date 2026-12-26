import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { ArabicText } from '@/components/ArabicText';
import { useSettingsStore } from '@/store/settingsStore';
import {
  JENIS_LABEL,
  KAMUS_LETTERS,
  KAMUS_TOTAL,
  loadLetter,
  loadSearchRows,
  searchKamus,
  stripHarakat,
  type JenisKata,
  type KamusEntry,
} from '@/lib/kamus';

type JenisFilter = JenisKata | 'semua';
const RESULTS_STEP = 60;
const formatNumber = (n: number) => n.toLocaleString('id-ID');

const chipClass = (active: boolean) =>
  `rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
    active
      ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
      : 'border-[#d0d0d5] bg-white text-[#3b3b4f] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-[#d0d0d5]'
  }`;

/** A related form (plural, present tense, verbal noun) in the entry's small print. */
function Form({ label, words }: { label: string; words: string[] }) {
  const showHarakat = useSettingsStore((s) => s.showHarakat);
  return (
    <span className="inline-flex items-baseline gap-1">
      {label}
      <span dir="rtl" lang="ar" className="font-arabic text-base text-[#1b1b32] dark:text-[#d0d0d5]">
        {words.map((word) => (showHarakat ? word : stripHarakat(word))).join('، ')}
      </span>
    </span>
  );
}

function EntryRow({ entry, onRoot }: { entry: KamusEntry; onRoot: (root: string) => void }) {
  const senses = entry.arti.split(';').map((sense) => sense.trim());
  return (
    <li className="flex items-start justify-between gap-4 border-b border-[#d0d0d5] py-3 dark:border-[#3b3b4f]">
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold text-[#0a0a23] dark:text-white">
          {senses.length === 1
            ? senses[0]
            : senses.map((sense, i) => (
                <span key={sense} className="mr-2">
                  <span className="text-[#856404] dark:text-[#f1be32]">{i + 1}.</span> {sense}{' '}
                </span>
              ))}
        </p>
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-xs text-[#66667a] dark:text-[#9898aa]">
          <span className="font-semibold text-[#856404] dark:text-[#f1be32]">
            {JENIS_LABEL[entry.jenis]}
          </span>
          {entry.akar && (
            <button
              type="button"
              onClick={() => onRoot(entry.akar!)}
              title="Lihat semua kata dari akar ini"
              aria-label={`Lihat semua kata dari akar ${entry.akar}`}
              className="inline-flex items-baseline gap-1 underline decoration-dotted underline-offset-4 hover:text-[#0a0a23] dark:hover:text-white"
            >
              akar
              <span dir="rtl" lang="ar" className="font-arabic text-base text-[#1b1b32] dark:text-[#d0d0d5]">
                {entry.akar.split('').join('-')}
              </span>
            </button>
          )}
          {entry.mudhari && <Form label="mudhari'" words={[entry.mudhari]} />}
          {entry.masdar && <Form label="mashdar" words={[entry.masdar]} />}
          {entry.jamak && <Form label="jamak" words={entry.jamak} />}
        </p>
      </div>
      <div className="max-w-[55%] shrink-0 text-right">
        <ArabicText
          text={{ ar: entry.ar, ar_no_harakat: stripHarakat(entry.ar) }}
          variant="body"
          speakable
          audioFile={`kamus/${entry.suara}`}
          className="text-[#0a0a23] dark:text-white"
        />
      </div>
    </li>
  );
}

function EntryList({ entries, onRoot }: { entries: KamusEntry[]; onRoot: (root: string) => void }) {
  return (
    <ul className="grid gap-x-10 lg:grid-cols-2">
      {entries.map((entry) => (
        <EntryRow key={`${entry.ar}|${entry.jenis}|${entry.mudhari ?? ''}`} entry={entry} onRoot={onRoot} />
      ))}
    </ul>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    <div className="card-fcc p-8 text-center text-sm text-[#4a4a60] dark:text-[#b0b0be]">{children}</div>
  );
}

/** Runs a dictionary download; `failed` lets the page say so instead of loading forever. */
function useLoad<T>(load: (() => Promise<T>) | null, key: string) {
  const [state, setState] = useState<{ key: string; data?: T; failed?: boolean }>({ key: '' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!load) return;
    let current = true;
    setState({ key });
    load().then(
      (data) => current && setState({ key, data }),
      () => current && setState({ key, failed: true })
    );
    return () => {
      current = false;
    };
    // `load` is a new function on every render; `key` says when the data really changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt, !load]);
  const fresh = state.key === key ? state : { key };
  return { data: fresh.data, failed: fresh.failed, retry: () => setAttempt((n) => n + 1) };
}

function LoadStatus({ failed, retry }: { failed?: boolean; retry: () => void }) {
  if (!failed) return <Message>Membuka kamus…</Message>;
  return (
    <Message>
      <p role="alert">Isi kamus gagal dimuat. Periksa koneksi internet Anda.</p>
      <button type="button" onClick={retry} className="btn-fcc-secondary mt-4">
        Coba lagi
      </button>
    </Message>
  );
}

function LetterBar({ current }: { current?: string }) {
  return (
    <nav
      aria-label="Huruf hijaiyah"
      className="sticky top-[var(--header-height,0px)] z-20 -mx-4 border-b border-[#d0d0d5] bg-white/95 px-4 py-2 backdrop-blur dark:border-[#3b3b4f] dark:bg-[#0a0a23]/95"
    >
      <ol dir="rtl" className="flex gap-1 overflow-x-auto lg:justify-between">
        {KAMUS_LETTERS.map((letter) => (
          <li key={letter.slug}>
            <Link
              to={`/kamus/${letter.slug}`}
              lang="ar"
              aria-label={`Huruf ${letter.nama}`}
              aria-current={letter.slug === current ? 'page' : undefined}
              ref={(el) => {
                // Keep the open letter visible in the scrolling bar on phones.
                if (el && letter.slug === current) {
                  const bar = el.closest('ol')!;
                  bar.scrollLeft += el.getBoundingClientRect().left - bar.getBoundingClientRect().left - bar.clientWidth / 2;
                }
              }}
              className={`flex h-9 w-8 items-center justify-center rounded-[4px] font-arabic text-lg font-bold ${
                letter.slug === current
                  ? 'bg-[#f1be32] text-[#0a0a23]'
                  : 'text-[#1b1b32] hover:bg-[#e5e6e8] dark:text-[#d0d0d5] dark:hover:bg-[#2a2a40]'
              }`}
            >
              {letter.huruf}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function LetterDirectory() {
  return (
    <ol dir="rtl" className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {KAMUS_LETTERS.map((letter) => (
        <li key={letter.slug}>
          <Link
            to={`/kamus/${letter.slug}`}
            className="card-fcc flex flex-col items-center gap-1 p-4 text-center transition-colors hover:border-[#f1be32]"
          >
            <span lang="ar" className="arabic-display text-4xl font-bold text-[#0a0a23] dark:text-white">
              {letter.huruf}
            </span>
            <span dir="ltr" className="text-sm font-bold text-[#0a0a23] dark:text-white">
              {letter.nama}
            </span>
            <span dir="ltr" className="text-xs text-[#66667a] dark:text-[#9898aa]">
              {formatNumber(letter.jumlah)} kata
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

function LetterPage({
  slug,
  jenis,
  onRoot,
}: {
  slug: string;
  jenis: JenisFilter;
  onRoot: (root: string) => void;
}) {
  const position = KAMUS_LETTERS.findIndex((letter) => letter.slug === slug);
  const letter = KAMUS_LETTERS[position];
  const previous = KAMUS_LETTERS[position - 1];
  const next = KAMUS_LETTERS[position + 1];
  const { data, failed, retry } = useLoad(() => loadLetter(slug), slug);

  // Like the guide words at the top of a printed dictionary's page.
  const groups = useMemo(() => {
    const map = new Map<string, KamusEntry[]>();
    for (const entry of data ?? []) {
      if (jenis !== 'semua' && entry.jenis !== jenis) continue;
      const list = map.get(entry.urut);
      if (list) list.push(entry);
      else map.set(entry.urut, [entry]);
    }
    return Array.from(map.entries());
  }, [data, jenis]);
  const shown = groups.reduce((sum, [, entries]) => sum + entries.length, 0);

  const jumpTo = (id: string) => document.getElementById(id)?.scrollIntoView();

  return (
    <div className="space-y-6">
      <div className="card-fcc flex items-center justify-between gap-4 p-5">
        <div>
          <h2 className="text-xl font-extrabold text-[#0a0a23] dark:text-white">Huruf {letter.nama}</h2>
          <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
            {jenis === 'semua'
              ? `${formatNumber(letter.jumlah)} kata`
              : `${formatNumber(shown)} dari ${formatNumber(letter.jumlah)} kata`}
          </p>
        </div>
        <span lang="ar" className="arabic-display text-5xl font-bold text-[#0a0a23] dark:text-white">
          {letter.huruf}
        </span>
      </div>

      {!data ? (
        <LoadStatus failed={failed} retry={retry} />
      ) : groups.length === 0 ? (
        <Message>Tidak ada kata jenis ini di huruf {letter.nama}.</Message>
      ) : (
        <>
          <nav aria-label="Dua huruf pertama" dir="rtl" className="flex flex-wrap gap-1.5">
            {groups.map(([guide]) => (
              <button
                key={guide}
                type="button"
                lang="ar"
                onClick={() => jumpTo(`awalan-${guide}`)}
                className={`${chipClass(false)} font-arabic !px-2.5 !py-1 !text-base`}
              >
                {guide}
              </button>
            ))}
          </nav>

          {groups.map(([guide, entries]) => (
            <section
              key={guide}
              id={`awalan-${guide}`}
              aria-label={`Awalan ${guide}`}
              className="scroll-mt-[calc(var(--header-height,0px)+4.5rem)]"
            >
              <h3 className="flex items-baseline justify-between border-b-2 border-[#f1be32] pb-1">
                <span className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
                  {entries.length} kata
                </span>
                <span lang="ar" dir="rtl" className="font-arabic text-2xl font-bold text-[#0a0a23] dark:text-white">
                  {guide}
                </span>
              </h3>
              <EntryList entries={entries} onRoot={onRoot} />
            </section>
          ))}
        </>
      )}

      <div className="flex justify-between gap-3">
        {previous ? (
          <Link to={`/kamus/${previous.slug}`} className="btn-fcc-secondary inline-flex items-center gap-1">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {previous.nama} <span lang="ar">{previous.huruf}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/kamus/${next.slug}`} className="btn-fcc-secondary inline-flex items-center gap-1">
            {next.nama} <span lang="ar">{next.huruf}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

function SearchResults({
  query,
  jenis,
  onRoot,
}: {
  query: string;
  jenis: JenisFilter;
  onRoot: (root: string) => void;
}) {
  const { data: rows, failed, retry } = useLoad(loadSearchRows, 'cari');
  const [limit, setLimit] = useState(RESULTS_STEP);
  useEffect(() => setLimit(RESULTS_STEP), [query, jenis]);

  const results = useMemo(() => {
    if (!rows) return [];
    const found = searchKamus(rows, query);
    return jenis === 'semua' ? found : found.filter((entry) => entry.jenis === jenis);
  }, [rows, query, jenis]);

  if (!rows) return <LoadStatus failed={failed} retry={retry} />;
  if (results.length === 0) {
    return (
      <Message>
        Kata “{query}” tidak ditemukan. Coba bentuk dasarnya, misalnya “tulis” untuk “menuliskan”, atau
        akar tiga hurufnya, misalnya كتب.
      </Message>
    );
  }
  return (
    <div className="space-y-4">
      <p role="status" className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
        {formatNumber(results.length)} kata cocok dengan “{query}”.
      </p>
      <EntryList entries={results.slice(0, limit)} onRoot={onRoot} />
      {results.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((n) => n + RESULTS_STEP)}
          className="btn-fcc-secondary w-full"
        >
          Tampilkan lebih banyak ({formatNumber(results.length - limit)} lagi)
        </button>
      )}
    </div>
  );
}

export default function Kamus() {
  const { huruf } = useParams();
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('cari') ?? '';
  const [query, setQuery] = useState(urlQuery);
  const [jenis, setJenis] = useState<JenisFilter>('semua');
  const deferredQuery = useDeferredValue(query).trim();

  // Back, forward and links to another letter change the URL; follow it.
  useEffect(() => setQuery(urlQuery), [urlQuery]);
  // Braces matter: newer browsers return a promise from scrollTo, and React would treat a
  // returned value as the cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [huruf]);

  const updateQuery = (value: string, replace = true) => {
    setQuery(value);
    setParams(value ? { cari: value } : {}, { replace });
  };
  const showRoot = (root: string) => {
    updateQuery(root, false);
    window.scrollTo(0, 0);
  };

  if (huruf && !KAMUS_LETTERS.some((letter) => letter.slug === huruf)) {
    return <Navigate to="/kamus" replace />;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
          Kamus Arab–Indonesia
        </h1>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          {formatNumber(KAMUS_TOTAL)} kata dari alif sampai ya: percakapan, berita, agama, ilmu, dan
          kehidupan sehari-hari. Pilih hurufnya, atau langsung cari katanya.
        </p>
      </div>

      <LetterBar current={huruf} />

      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66667a]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            aria-label="Cari di seluruh kamus"
            placeholder="Cari arti (rumah), kata Arab (بيت), atau akar (كتب)..."
            className="w-full rounded-[4px] border border-[#d0d0d5] bg-white py-2.5 pl-9 pr-4 text-sm text-[#0a0a23] focus:border-[#f1be32] focus:outline-none dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-white"
          />
        </div>
        {(huruf || deferredQuery) && (
          <div role="group" aria-label="Filter jenis kata" className="flex flex-wrap gap-1.5">
            {(['semua', ...Object.keys(JENIS_LABEL)] as JenisFilter[]).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setJenis(value)}
                aria-pressed={jenis === value}
                className={chipClass(jenis === value)}
              >
                {value === 'semua' ? 'Semua' : JENIS_LABEL[value]}
              </button>
            ))}
          </div>
        )}
      </div>

      {deferredQuery ? (
        <SearchResults query={deferredQuery} jenis={jenis} onRoot={showRoot} />
      ) : huruf ? (
        <LetterPage key={huruf} slug={huruf} jenis={jenis} onRoot={showRoot} />
      ) : (
        <LetterDirectory />
      )}

      <details className="card-fcc p-5 text-sm text-[#4a4a60] dark:text-[#b0b0be]">
        <summary className="cursor-pointer font-bold text-[#0a0a23] dark:text-white">
          Cara membaca kamus ini, dan sumbernya
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>
            Kata diurutkan menurut <strong>huruf pertamanya</strong>, bukan akarnya. Kata مَكْتَبَةٌ ada di
            huruf Mim. Awalan <strong>الـ</strong> tidak dihitung.
          </li>
          <li>
            Tekan <strong>akar</strong> untuk melihat semua kata sekeluarga. Hafal satu akar, Anda mendapat
            banyak kata.
          </li>
          <li>
            Angka 1, 2, 3 memisahkan arti yang berbeda. Koma memisahkan arti yang mirip.
          </li>
          <li>
            Isim: kata benda. Fi'il: kata kerja, ditulis dalam bentuk lampau. Harf: kata tugas seperti
            “di” dan “dari”.
          </li>
          <li>
            Kata, harakat, dan bentuk jamaknya bersumber dari{' '}
            <a
              href="https://en.wiktionary.org/wiki/Category:Arabic_lemmas"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Wiktionary
            </a>{' '}
            (lisensi{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/deed.id"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              CC BY-SA 4.0
            </a>
            ). Arti Indonesianya ditulis AI dan belum diperiksa ahli bahasa. Untuk hal penting, cocokkan
            dengan kamus cetak.
          </li>
        </ul>
      </details>
    </div>
  );
}

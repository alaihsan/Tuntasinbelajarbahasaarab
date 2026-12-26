import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import glossaryData from '@/data/glossary.json';
import type { GlossaryEntry } from '@/types/curriculum';
import { normalizeArabic } from '@/lib/normalizeArabic';
import { ArabicText } from '@/components/ArabicText';

const entries = glossaryData as GlossaryEntry[];
const CATEGORIES = ['Semua', 'Isim', "Fi'il", 'Harf', 'Frasa Berita'] as const;
type ViewMode = 'kata' | 'akar';

function WordRow({ item }: { item: GlossaryEntry }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-[4px] border border-[#d0d0d5] bg-white p-3 dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
      <div className="space-y-1">
        <span className="inline-block rounded-[4px] bg-[#f5f6f7] px-2 py-0.5 text-[11px] font-semibold text-[#856404] dark:bg-[#1b1b32] dark:text-[#f1be32]">
          {item.category}
        </span>
        <p className="text-sm font-bold text-[#0a0a23] dark:text-white">{item.meaning}</p>
        {item.example && (
          <p className="text-xs text-[#4a4a60] dark:text-[#b0b0be]">{item.example.id}</p>
        )}
      </div>
      <ArabicText
        text={item}
        variant="body"
        speakable
        className="text-[#0a0a23] dark:text-white"
      />
    </div>
  );
}

export default function Glossary() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Semua');
  const [view, setView] = useState<ViewMode>('akar');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const qNormAr = normalizeArabic(query);

    return entries.filter((item) => {
      if (category !== 'Semua' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.meaning.toLowerCase().includes(q) ||
        item.ar_no_harakat.includes(q) ||
        normalizeArabic(item.ar).includes(qNormAr) ||
        (!!qNormAr && !!item.root && normalizeArabic(item.root).includes(qNormAr))
      );
    });
  }, [query, category]);

  // Group filtered words by root (akar). Words without a root (particles) go last.
  const rootGroups = useMemo(() => {
    const map = new Map<string, GlossaryEntry[]>();
    for (const item of filtered) {
      if (!item.root) continue;
      const list = map.get(item.root) ?? [];
      list.push(item);
      map.set(item.root, list);
    }
    const groups = Array.from(map.entries()).map(([root, words]) => ({ root, words }));
    groups.sort((a, b) => b.words.length - a.words.length);
    const withoutRoot = filtered.filter((item) => !item.root);
    return { groups, withoutRoot };
  }, [filtered]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:py-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
          Glosarium Kosakata Berita
        </h1>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          Cari kosakata Arab-Indonesia yang sering muncul di berita. Gunakan toggle
          Harakat di header untuk berlatih membaca tanpa baris.
        </p>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          <strong>Cara menghafal:</strong> hampir semua kata Arab dibentuk dari{' '}
          <strong>akar tiga huruf</strong>. Hafal satu akar, Anda mendapat beberapa kata
          sekaligus. Mode <em>Per Akar</em> mengelompokkannya untuk Anda.
        </p>
      </div>

      <div role="group" aria-label="Tampilan glosarium" className="flex gap-1.5">
        {(
          [
            ['akar', 'Per Akar'],
            ['kata', 'Per Kata'],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            onClick={() => setView(mode)}
            aria-pressed={view === mode}
            className={`rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
              view === mode
                ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
                : 'border-[#d0d0d5] bg-white text-[#3b3b4f] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-[#d0d0d5]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66667a]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Cari kosakata Arab atau arti Indonesia"
            placeholder="Cari arti (mis. pemerintah) atau kata Arab (mis. حكومة)..."
            className="w-full rounded-[4px] border border-[#d0d0d5] bg-white py-2.5 pl-9 pr-4 text-sm text-[#0a0a23] focus:border-[#f1be32] focus:outline-none dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-white"
          />
        </div>

        <div role="group" aria-label="Filter kategori kata" className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat
                  ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
                  : 'border-[#d0d0d5] bg-white text-[#3b3b4f] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-[#d0d0d5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
        Menampilkan {filtered.length} dari {entries.length} kosakata (diambil dari 10
        paragraf contoh berita dan kurikulum).
      </p>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="card-fcc p-8 text-center text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          Tidak ada kosakata yang cocok dengan pencarian Anda.
        </div>
      ) : view === 'akar' ? (
        <div className="space-y-5">
          {rootGroups.groups.map(({ root, words }) => (
            <section key={root} className="card-fcc space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d0d0d5] pb-3 dark:border-[#3b3b4f]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                    Akar kata · {words.length} kata
                  </p>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="arabic-display text-3xl font-bold text-[#0a0a23] dark:text-white"
                  >
                    {root}
                  </p>
                </div>
                <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
                  Huruf inti: {root.split('').join(' · ')}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {words.map((item) => (
                  <WordRow key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}

          {rootGroups.withoutRoot.length > 0 && (
            <section className="card-fcc space-y-4 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
                  Partikel · tanpa akar
                </p>
                <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
                  Kata pendek seperti ini dihafal langsung, tidak lewat akar.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {rootGroups.withoutRoot.map((item) => (
                  <WordRow key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((item) => (
            <article key={item.id} className="card-fcc space-y-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="inline-block rounded-[4px] bg-[#f5f6f7] px-2 py-0.5 text-xs font-semibold text-[#856404] dark:bg-[#0a0a23] dark:text-[#f1be32]">
                    {item.category}
                  </span>
                  <p className="text-base font-bold text-[#0a0a23] dark:text-white">
                    {item.meaning}
                  </p>
                </div>
                <ArabicText
                  text={item}
                  variant="example"
                  speakable
                  className="text-[#0a0a23] dark:text-white"
                />
              </div>

              {item.example && (
                <div className="rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-3 dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
                  <ArabicText
                    text={item.example}
                    variant="body"
                    as="p"
                    className="text-right text-[#0a0a23] dark:text-white"
                  />
                  <p className="mt-1 text-xs text-[#4a4a60] dark:text-[#b0b0be]">
                    {item.example.id}
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

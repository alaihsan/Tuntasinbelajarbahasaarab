import letterIndex from '@/data/kamus/index.json';
import { normalizeArabic } from '@/lib/normalizeArabic';

export type JenisKata = 'isim' | 'fiil' | 'sifat' | 'ket' | 'harf' | 'nama' | 'frasa';

export interface KamusEntry {
  ar: string;
  /** Meanings: senses separated by ";", synonyms by ",". */
  arti: string;
  jenis: JenisKata;
  akar?: string;
  jamak?: string[];
  mudhari?: string;
  masdar?: string;
  /** Guide letters: the first two letters the entry is sorted under. */
  urut: string;
  /** Position in the word-frequency list; lower is more common. */
  no?: number;
  /** Recording in public/audio/kamus. */
  suara: string;
}

export interface KamusLetter {
  huruf: string;
  nama: string;
  slug: string;
  jumlah: number;
}

export const KAMUS_LETTERS = letterIndex as KamusLetter[];
export const KAMUS_TOTAL = KAMUS_LETTERS.reduce((sum, letter) => sum + letter.jumlah, 0);

export const JENIS_LABEL: Record<JenisKata, string> = {
  isim: 'Isim',
  fiil: "Fi'il",
  sifat: 'Sifat',
  ket: 'Keterangan',
  harf: 'Harf',
  nama: 'Nama diri',
  frasa: 'Ungkapan',
};

export function stripHarakat(text: string): string {
  return text.replace(/[\u064B-\u0652\u0670]/g, '');
}

// One chunk per letter, downloaded only when that letter (or a search) needs it.
const letterFiles = import.meta.glob<KamusEntry[]>('@/data/kamus/!(index).json', {
  import: 'default',
});
const loaders = new Map(
  Object.entries(letterFiles).map(([path, load]) => [path.match(/([^/]+)\.json$/)![1], load])
);

export function loadLetter(slug: string): Promise<KamusEntry[]> {
  const load = loaders.get(slug);
  return load ? load() : Promise.reject(new Error(`Unknown letter: ${slug}`));
}

interface SearchRow {
  entry: KamusEntry;
  word: string;
  forms: string[];
  root: string;
  arti: string;
  /** Every meaning on its own. */
  meanings: string[];
}

let searchRows: Promise<SearchRow[]> | null = null;

/** Drops the hamza from its seat, so سؤال is also found by typing سوال, and سأل by سال. */
function foldArabic(text: string): string {
  return normalizeArabic(text).replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, 'ا');
}

function withoutArticle(text: string): string {
  return text.length > 4 && text.startsWith('ال') ? text.slice(2) : text;
}

function toSearchRow(entry: KamusEntry): SearchRow {
  const arti = entry.arti.toLowerCase();
  return {
    entry,
    word: withoutArticle(foldArabic(entry.ar)),
    forms: [entry.mudhari, entry.masdar, ...(entry.jamak ?? [])]
      .filter((form): form is string => !!form)
      .map(foldArabic),
    root: entry.akar ? foldArabic(entry.akar) : '',
    arti,
    meanings: arti
      .split(/[;,/]/)
      .map((meaning) => meaning.trim())
      .filter(Boolean),
  };
}

export function loadSearchRows(): Promise<SearchRow[]> {
  if (!searchRows) {
    searchRows = Promise.all(KAMUS_LETTERS.map((letter) => loadLetter(letter.slug)))
      .then((letters) => letters.flat().map(toSearchRow))
      .catch((error: unknown) => {
        searchRows = null; // let the next search try the download again
        throw error;
      });
  }
  return searchRows;
}

/** Lower is better; null means no match. */
function rankArabic(row: SearchRow, query: string, root: string): number | null {
  const bare = withoutArticle(query);
  if (row.word === bare || row.word === query) return 0;
  if (row.root && row.root === root) return 1;
  if (row.forms.includes(query)) return 2;
  if (row.word.startsWith(bare)) return 3;
  if (query.length > 1 && row.word.includes(bare)) return 4;
  return null;
}

function rankIndonesian(row: SearchRow, query: string): number | null {
  const position = row.meanings.indexOf(query);
  if (position === 0) return 0;
  if (position > 0) return 1;
  // "makan (satu kali)" answers "makan" too, but after the word that means exactly that.
  if (row.meanings.some((meaning) => meaning.replace(/\s*\([^)]*\)/g, '') === query)) return 1;
  if (!row.arti.includes(query)) return null;
  const words = row.arti.split(/[^\p{L}\p{N}'’-]+/u);
  if (query.includes(' ') || words.includes(query)) return 2;
  if (words.some((word) => word.startsWith(query))) return 3;
  return query.length >= 3 ? 4 : null;
}

export function searchKamus(rows: SearchRow[], rawQuery: string): KamusEntry[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const isArabic = /[\u0621-\u064A]/.test(query);
  const arabic = foldArabic(query);
  // A root may be typed as كتب, ك ت ب or ك-ت-ب.
  const root = arabic.replace(/[\s\-·.]/g, '');

  const hits: { entry: KamusEntry; rank: number }[] = [];
  for (const row of rows) {
    const rank = isArabic ? rankArabic(row, arabic, root) : rankIndonesian(row, query);
    if (rank !== null) hits.push({ entry: row.entry, rank });
  }
  const commonness = (entry: KamusEntry) => entry.no ?? Number.MAX_SAFE_INTEGER;
  hits.sort((a, b) => a.rank - b.rank || commonness(a.entry) - commonness(b.entry));
  return hits.map((hit) => hit.entry);
}

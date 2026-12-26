import beritaData from '@/data/berita/berita.json';
import dialogData from '@/data/berita/dialog.json';
import sampleNewsData from '@/data/sampleNews.json';
import { splitArabicSentences, type SpeechItem } from '@/lib/speech';
import type { ArabicPair, SampleNewsArticle } from '@/types/curriculum';

export type Level = 'dasar' | 'menengah' | 'mahir';

/** One Arabic sentence, title or word with its Indonesian meaning. */
export interface Kalimat extends ArabicPair {
  arti: string;
  /** Meaning of each word in this sentence, one per space-separated word of `ar`. */
  kata?: string[];
  /**
   * Recording under public/audio/berita, written by scripts/generate_audio.py. The long article
   * has none: its sentences are in the audio manifest.
   */
  suara?: string;
}

export interface Kosakata extends Kalimat {
  /** Root letters, when the word has a root worth learning. */
  akar?: string;
}

export interface Berita {
  id: string;
  level: Level;
  jenis: string;
  judul: Kalimat;
  paragraf: Kalimat[][];
  kosakata: Kosakata[];
}

export interface Dialog {
  id: string;
  level: Level;
  tema: string;
  situasi: string;
  judul: Kalimat;
  baris: (Kalimat & { siapa: string })[];
  kosakata: Kosakata[];
}

export const BERITA = beritaData as Berita[];
export const DIALOG = dialogData as Dialog[];

export const LEVELS: { id: Level; label: string; ciri: string }[] = [
  { id: 'dasar', label: 'Dasar', ciri: 'Kalimat pendek dengan kata sehari-hari.' },
  { id: 'menengah', label: 'Menengah', ciri: 'Kalimat lebih panjang dan kata khas berita.' },
  { id: 'mahir', label: 'Mahir', ciri: 'Gaya bahasa koran dan siaran berita.' },
];

export const levelLabel = (level: Level) => LEVELS.find((l) => l.id === level)?.label ?? level;

export const audioPath = (text: Kalimat) => (text.suara ? `berita/${text.suara}` : undefined);

export const toSpeechItem = (id: string, text: Kalimat, label: string): SpeechItem => ({
  id,
  text: text.ar,
  label,
  file: audioPath(text),
});

const longArticle = sampleNewsData as SampleNewsArticle;

/** The ten-paragraph article, in the same shape as the short ones: one line per sentence. */
export const BERITA_PANJANG: Berita = {
  id: 'panjang',
  level: 'mahir',
  jenis: 'Berita Panjang',
  judul: { ...longArticle.title, arti: longArticle.titleId, kata: longArticle.titleKata },
  paragraf: longArticle.paragraphs.map((paragraph) => {
    const plain = splitArabicSentences(paragraph.ar_no_harakat);
    const meaning = splitArabicSentences(paragraph.translationId);
    return splitArabicSentences(paragraph.ar).map((ar, i) => ({
      ar,
      ar_no_harakat: plain[i],
      arti: meaning[i],
      kata: paragraph.kata[i],
    }));
  }),
  kosakata: [],
};

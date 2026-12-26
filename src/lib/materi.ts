import materiData from '@/data/materi/materi.json';
import type { ArabicPair } from '@/types/curriculum';

/** Arabic text with its recording under public/audio/materi; null when it has no sound of its own. */
export interface TeksArab extends ArabicPair {
  suara: string | null;
}

export type Sel = string | TeksArab;

export type Blok =
  | { jenis: 'teks'; teks: string }
  | { jenis: 'langkah'; butir: string[] }
  | { jenis: 'contoh'; butir: (TeksArab & { arti: string })[] }
  | { jenis: 'tabel'; kepala: string[]; baris: Sel[][] };

export interface Soal {
  tanya: string;
  pilihan: string[];
  jawaban: string;
  alasan: string;
}

export interface Bab {
  id: string;
  judul: string;
  arab: TeksArab;
  /** The whole chapter in one sentence. */
  inti: string;
  /** An everyday comparison. */
  ibarat: string;
  bagian: { judul: string; isi: Blok[] }[];
  awas: string[];
  soal: Soal[];
}

export interface BagianMateri {
  nomor: number;
  judul: string;
  ket: string;
  bab: Bab[];
}

export const MATERI = materiData as BagianMateri[];
export const SEMUA_BAB = MATERI.flatMap((bagian) => bagian.bab.map((bab) => ({ bab, bagian })));

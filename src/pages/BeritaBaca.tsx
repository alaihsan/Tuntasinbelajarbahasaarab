import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Languages, Volume2 } from 'lucide-react';
import { ArabicText } from '@/components/ArabicText';
import { AudioQueueBar } from '@/components/AudioQueueBar';
import { WordByWord } from '@/components/WordByWord';
import {
  audioPath,
  BERITA,
  BERITA_PANJANG,
  DIALOG,
  levelLabel,
  toSpeechItem,
  type Berita,
  type Dialog,
  type Kalimat,
  type Kosakata,
  type Level,
} from '@/lib/berita';
import { isSpeechSupported } from '@/lib/speech';
import { useAudioQueue } from '@/lib/useAudioQueue';

interface Line {
  id: string;
  text: Kalimat;
  /** Who says it (dialogues only). */
  speaker?: string;
  /** Second speaker of a dialogue: shown indented, in another colour. */
  second?: boolean;
}

interface Reading {
  title: Kalimat;
  level: Level;
  kind: string;
  situation?: string;
  /** Lines grouped by paragraph; a dialogue is one group. */
  groups: Line[][];
  words: Kosakata[];
  listUrl: string;
  previous?: { to: string; label: string };
  next?: { to: string; label: string };
}

const smallButton =
  'inline-flex items-center gap-1.5 rounded-[4px] border border-[#d0d0d5] px-2.5 py-1.5 text-xs font-medium text-[#1b1b32] transition-colors hover:border-[#f1be32] dark:border-[#3b3b4f] dark:text-[#d0d0d5] dark:hover:border-[#f1be32]';

/** Remembers which lines have something opened, and can open or close them all at once. */
function useOpenLines(ids: string[]) {
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const all = ids.every((id) => opened.has(id));
  return {
    all,
    has: (id: string) => opened.has(id),
    toggleAll: () => setOpened(new Set(all ? [] : ids)),
    toggle: (id: string) =>
      setOpened((current) => {
        const next = new Set(current);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
  };
}

function WordsButton({ open, label, onClick }: { open: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-label={`${open ? 'Tutup' : 'Lihat'} terjemahan per kata: ${label}`}
      className={`${smallButton} ${open ? 'border-[#f1be32] bg-[#f1be32]/20 dark:border-[#f1be32]' : ''}`}
    >
      <Languages className="h-3.5 w-3.5" aria-hidden="true" />
      {open ? 'Tutup per kata' : 'Per kata'}
    </button>
  );
}

interface LineRowProps {
  line: Line;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  wordsOpen: boolean;
  onToggleWords: () => void;
  onPlay: () => void;
  register: (el: HTMLElement | null) => void;
}

function LineRow({
  line,
  active,
  open,
  onToggle,
  wordsOpen,
  onToggleWords,
  onPlay,
  register,
}: LineRowProps) {
  return (
    <div
      ref={register}
      className={`scroll-mb-8 scroll-mt-[calc(var(--header-height,60px)+96px)] space-y-2 rounded-[4px] border-l-4 px-3 py-2.5 transition-colors ${
        line.speaker ? (line.second ? 'sm:ml-12' : 'sm:mr-12') : ''
      } ${
        active
          ? 'border-l-[#f1be32] bg-[#f1be32]/15 ring-1 ring-[#f1be32]/60'
          : line.speaker
            ? line.second
              ? 'border-l-[#3b3b4f] bg-[#f5f6f7] dark:border-l-[#9898aa] dark:bg-[#0a0a23]'
              : 'border-l-[#f1be32] bg-[#f5f6f7] dark:bg-[#0a0a23]'
            : 'border-l-transparent'
      }`}
    >
      {line.speaker && (
        <span className="block text-xs font-bold text-[#856404] dark:text-[#f1be32]">
          {line.speaker}
        </span>
      )}
      {wordsOpen && line.text.kata ? (
        <WordByWord text={line.text} meanings={line.text.kata} />
      ) : (
        <ArabicText
          text={line.text}
          variant="body"
          as="p"
          className="text-right text-[#0a0a23] dark:text-[#f0f0f4]"
        />
      )}
      {open && (
        <p className="text-sm leading-relaxed text-[#3b3b4f] dark:text-[#c8c8d4]">
          {line.text.arti}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-label={`${open ? 'Tutup' : 'Lihat'} terjemahan: ${line.text.ar_no_harakat}`}
          className={smallButton}
        >
          {open ? (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {open ? 'Tutup terjemahan' : 'Lihat terjemahan'}
        </button>
        {line.text.kata && (
          <WordsButton open={wordsOpen} label={line.text.ar_no_harakat} onClick={onToggleWords} />
        )}
        {isSpeechSupported() && (
          <button
            type="button"
            onClick={onPlay}
            aria-label={`Putar mulai dari: ${line.text.ar_no_harakat}`}
            className={smallButton}
          >
            <Volume2
              className={`h-3.5 w-3.5 ${active ? 'animate-pulse' : ''}`}
              aria-hidden="true"
            />
            <span>
              Putar<span className="max-sm:hidden"> dari sini</span>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

function PagerLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="btn-fcc-secondary text-sm">
      {children}
    </Link>
  );
}

function Reader({ reading }: { reading: Reading }) {
  const rows = useRef<Record<string, HTMLElement | null>>({});
  const isDialogue = Boolean(reading.situation);

  const items = useMemo(() => {
    const lines = reading.groups.flat();
    return [
      toSpeechItem('judul', reading.title, 'Judul'),
      ...lines.map((line, i) =>
        toSpeechItem(line.id, line.text, line.speaker ?? `Kalimat ${i + 1} dari ${lines.length}`)
      ),
    ];
  }, [reading]);

  const queue = useAudioQueue(items, (item) =>
    rows.current[item.id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  );
  const activeId = queue.active?.id;

  const ids = items.map((item) => item.id);
  const meanings = useOpenLines(ids);
  const words = useOpenLines(ids);

  // Braces matter: newer browsers return a promise from scrollTo, and React would treat a
  // returned value as the cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-10">
      <Link
        to={reading.listUrl}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3b3b4f] hover:underline dark:text-[#d0d0d5]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {isDialogue ? 'Semua dialog' : 'Semua berita'}
      </Link>

      <AudioQueueBar queue={queue} hint="Dibaca berurutan sampai selesai." />

      <article className="card-fcc space-y-5 p-4 sm:p-8">
        <header
          className={`space-y-3 border-b border-[#d0d0d5] pb-5 transition-colors dark:border-[#3b3b4f] ${
            activeId === 'judul' ? 'rounded-[4px] bg-[#f1be32]/15 p-3 ring-1 ring-[#f1be32]/60' : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#856404] dark:text-[#f1be32]">
              {reading.kind}
              <span className="rounded-[4px] bg-[#f1be32] px-2 py-0.5 text-[#0a0a23]">
                {levelLabel(reading.level)}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={meanings.toggleAll}
                aria-pressed={meanings.all}
                className="btn-fcc-secondary py-1.5 text-xs"
              >
                {meanings.all ? (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {meanings.all ? 'Tutup semua terjemahan' : 'Lihat semua terjemahan'}
              </button>
              <button
                type="button"
                onClick={words.toggleAll}
                aria-pressed={words.all}
                className="btn-fcc-secondary py-1.5 text-xs"
              >
                <Languages className="h-3.5 w-3.5" aria-hidden="true" />
                {words.all ? 'Tutup semua per kata' : 'Lihat semua per kata'}
              </button>
            </div>
          </div>
          <ArabicText
            text={reading.title}
            variant="display"
            as="h1"
            className="text-right font-bold text-[#0a0a23] dark:text-white"
          />
          {words.has('judul') && reading.title.kata && (
            <WordByWord text={reading.title} meanings={reading.title.kata} />
          )}
          {reading.situation && (
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">{reading.situation}</p>
          )}
          {meanings.has('judul') && (
            <p className="text-sm font-semibold text-[#3b3b4f] dark:text-[#d0d0d5]">
              {reading.title.arti}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => meanings.toggle('judul')}
              aria-expanded={meanings.has('judul')}
              className={smallButton}
            >
              {meanings.has('judul') ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {meanings.has('judul') ? 'Tutup terjemahan judul' : 'Lihat terjemahan judul'}
            </button>
            {reading.title.kata && (
              <WordsButton
                open={words.has('judul')}
                label={reading.title.ar_no_harakat}
                onClick={() => words.toggle('judul')}
              />
            )}
          </div>
        </header>

        {reading.groups.map((group, g) => (
          <section
            key={group[0].id}
            className={
              isDialogue
                ? 'space-y-2'
                : 'border-b border-[#e5e6e8] pb-3 last:border-b-0 last:pb-0 dark:border-[#2a2a40]'
            }
          >
            {!isDialogue && (
              <p className="px-3 pt-1 text-xs font-semibold text-[#66667a] dark:text-[#9898aa]">
                Paragraf {g + 1} dari {reading.groups.length}
              </p>
            )}
            {group.map((line) => (
              <LineRow
                key={line.id}
                line={line}
                active={activeId === line.id}
                open={meanings.has(line.id)}
                onToggle={() => meanings.toggle(line.id)}
                wordsOpen={words.has(line.id)}
                onToggleWords={() => words.toggle(line.id)}
                onPlay={() => queue.playFrom((id) => id === line.id)}
                register={(el) => {
                  rows.current[line.id] = el;
                }}
              />
            ))}
          </section>
        ))}
      </article>

      {reading.words.length > 0 && (
        <section aria-labelledby="kosakata" className="card-fcc space-y-3 p-4 sm:p-6">
          <div>
            <h2 id="kosakata" className="text-base font-bold text-[#0a0a23] dark:text-white">
              Kosakata kunci
            </h2>
            <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
              Hafalkan ini dulu, lalu baca ulang teksnya. Tekan akar untuk melihat kata sekeluarganya di
              kamus.
            </p>
          </div>
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {reading.words.map((word) => (
              <li
                key={word.ar}
                className="flex items-center justify-between gap-3 border-b border-[#e5e6e8] py-2 dark:border-[#2a2a40]"
              >
                <span className="text-sm text-[#3b3b4f] dark:text-[#d0d0d5]">
                  {word.arti}
                  {word.akar && (
                    <Link
                      to={`/kamus?cari=${word.akar}`}
                      className="ml-2 whitespace-nowrap text-xs text-[#66667a] underline dark:text-[#9898aa]"
                    >
                      akar{' '}
                      <span dir="rtl" lang="ar" className="font-arabic text-sm">
                        {[...word.akar].join(' ')}
                      </span>
                    </Link>
                  )}
                </span>
                <ArabicText
                  text={word}
                  variant="body"
                  speakable
                  audioFile={audioPath(word)}
                  className="text-[#0a0a23] dark:text-white"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
        {isDialogue ? 'Dialog' : 'Berita'} ini fiktif, ditulis untuk latihan membaca. Matikan tombol
        Harakat di atas untuk mencoba membaca tanpa harakat.
      </p>

      <nav aria-label="Bacaan lain" className="flex flex-wrap justify-between gap-3">
        {reading.previous ? (
          <PagerLink to={reading.previous.to}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {reading.previous.label}
          </PagerLink>
        ) : (
          <span />
        )}
        {reading.next && (
          <PagerLink to={reading.next.to}>
            {reading.next.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </PagerLink>
        )}
      </nav>
    </div>
  );
}

export function BeritaBaca() {
  const { id } = useParams();
  const reading = useMemo<Reading | null>(() => {
    const all = [...BERITA, BERITA_PANJANG];
    const index = all.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const item = all[index];
    const link = (other?: Berita) =>
      other && { to: `/berita/${other.id}`, label: other.jenis };
    return {
      title: item.judul,
      level: item.level,
      kind: item.jenis,
      groups: item.paragraf.map((sentences, p) =>
        sentences.map((text, s) => ({ id: `p${p}-s${s}`, text }))
      ),
      words: item.kosakata,
      listUrl: '/berita',
      previous: link(all[index - 1]),
      next: link(all[index + 1]),
    };
  }, [id]);
  return reading ? <Reader key={id} reading={reading} /> : <Navigate to="/berita" replace />;
}

export function DialogBaca() {
  const { id } = useParams();
  const reading = useMemo<Reading | null>(() => {
    const index = DIALOG.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const item = DIALOG[index];
    const link = (other?: Dialog) =>
      other && { to: `/berita/dialog/${other.id}`, label: other.tema };
    return {
      title: item.judul,
      level: item.level,
      kind: `Dialog · ${item.tema}`,
      situation: item.situasi,
      groups: [
        item.baris.map((text, i) => ({
          id: `b${i}`,
          text,
          speaker: text.siapa,
          second: text.siapa !== item.baris[0].siapa,
        })),
      ],
      words: item.kosakata,
      listUrl: '/berita?isi=dialog',
      previous: link(DIALOG[index - 1]),
      next: link(DIALOG[index + 1]),
    };
  }, [id]);
  return reading ? (
    <Reader key={id} reading={reading} />
  ) : (
    <Navigate to="/berita?isi=dialog" replace />
  );
}

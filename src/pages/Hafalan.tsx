import { useEffect, useMemo, useState } from 'react';
import { Eye, Layers, RotateCcw } from 'lucide-react';
import glossaryData from '@/data/glossary.json';
import type { GlossaryEntry } from '@/types/curriculum';
import {
  MAX_BOX,
  buildQueue,
  rootOptions,
  todayLocal,
} from '@/lib/flashcards';
import { useFlashcardStore } from '@/store/flashcardStore';
import { ArabicText } from '@/components/ArabicText';

const entries = glossaryData as GlossaryEntry[];
const byId = new Map(entries.map((e) => [e.id, e]));
const roots = rootOptions(entries);

function buildSessionFor(root: string | null): string[] {
  return buildQueue(entries, useFlashcardStore.getState().records, todayLocal(), root);
}

export default function Hafalan() {
  const records = useFlashcardStore((s) => s.records);
  const recordAnswer = useFlashcardStore((s) => s.recordAnswer);
  const resetProgress = useFlashcardStore((s) => s.resetProgress);

  const [root, setRoot] = useState<string | null>(null);
  const [queue, setQueue] = useState<string[]>(() => buildSessionFor(null));
  const [revealed, setRevealed] = useState(false);
  const [stats, setStats] = useState({ remembered: 0, forgotten: 0 });

  const currentId = queue[0];
  const current = currentId ? byId.get(currentId) : undefined;

  const family = useMemo(() => {
    if (!current?.root) return [];
    return entries.filter((e) => e.root === current.root && e.id !== current.id);
  }, [current]);

  const learnedCount = Object.keys(records).filter((id) => byId.has(id)).length;
  const masteredCount = Object.values(records).filter((r) => r.box >= MAX_BOX).length;

  const startSession = (nextRoot: string | null) => {
    setRoot(nextRoot);
    setQueue(buildSessionFor(nextRoot));
    setRevealed(false);
    setStats({ remembered: 0, forgotten: 0 });
  };

  const answer = (remembered: boolean) => {
    if (!current) return;
    recordAnswer(current.id, remembered, todayLocal());
    setStats((s) => ({
      remembered: s.remembered + (remembered ? 1 : 0),
      forgotten: s.forgotten + (remembered ? 0 : 1),
    }));
    // Forgotten cards go to the back of this session so they come back soon.
    setQueue((q) => (remembered ? q.slice(1) : [...q.slice(1), q[0]]));
    setRevealed(false);
  };

  // Keyboard: Space reveals; 1 = lupa, 2 = ingat (after reveal).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;
      if (!current) return;
      if (!revealed && e.key === ' ') {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && e.key === '1') {
        e.preventDefault();
        answer(false);
      } else if (revealed && e.key === '2') {
        e.preventDefault();
        answer(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // answer depends on current and queue; re-bind when they change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, revealed]);

  const handleReset = () => {
    if (window.confirm('Hapus semua riwayat hafalan? Kartu akan dimulai dari awal.')) {
      resetProgress();
      startSession(root);
    }
  };

  const sessionDone = queue.length === 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:py-10">
      <div className="space-y-2">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
          <Layers className="h-6 w-6 text-[#f1be32]" aria-hidden="true" />
          Hafalan Kosakata
        </h1>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          Lihat kata Arab, sebutkan artinya dalam hati, lalu tekan <strong>Lihat arti</strong>.
          Pilih <strong>Ingat</strong> bila benar, <strong>Lupa</strong> bila tidak. Kata yang
          lupa akan muncul lagi lebih sering.
        </p>
        <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
          Pintasan: <kbd className="rounded border px-1 font-mono">Spasi</kbd> lihat arti ·{' '}
          <kbd className="rounded border px-1 font-mono">1</kbd> lupa ·{' '}
          <kbd className="rounded border px-1 font-mono">2</kbd> ingat
        </p>
      </div>

      <div className="card-fcc flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <span className="text-[#3b3b4f] dark:text-[#d0d0d5]">
          Sudah dipelajari: <strong>{learnedCount}</strong> dari {entries.length} kata ·
          Dikuasai: <strong>{masteredCount}</strong>
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-[#a41c1c] hover:underline dark:text-[#f87171]"
        >
          Reset hafalan
        </button>
      </div>

      <div role="group" aria-label="Pilih akar untuk dihafal" className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => startSession(null)}
          aria-pressed={root === null}
          className={`rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
            root === null
              ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
              : 'border-[#d0d0d5] bg-white text-[#3b3b4f] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-[#d0d0d5]'
          }`}
        >
          Semua kata
        </button>
        {roots.map(({ root: r, count }) => (
          <button
            key={r}
            type="button"
            onClick={() => startSession(r)}
            aria-pressed={root === r}
            className={`rounded-[4px] border px-3 py-1.5 font-arabic text-sm transition-colors ${
              root === r
                ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
                : 'border-[#d0d0d5] bg-white text-[#3b3b4f] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-[#d0d0d5]'
            }`}
          >
            <span dir="rtl" lang="ar">
              {r}
            </span>{' '}
            <span className="text-[10px] opacity-70">({count})</span>
          </button>
        ))}
      </div>

      {sessionDone ? (
        <div className="card-fcc space-y-4 p-8 text-center">
          <h2 className="text-xl font-bold text-[#0a0a23] dark:text-white">
            {stats.remembered + stats.forgotten > 0 ? 'Sesi selesai' : 'Tidak ada kartu jatuh tempo'}
          </h2>
          {stats.remembered + stats.forgotten > 0 ? (
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              Ingat: <strong>{stats.remembered}</strong> · Lupa: <strong>{stats.forgotten}</strong>
            </p>
          ) : (
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              Semua kata di pilihan ini sudah cukup sering diulang. Kembali besok, atau pilih
              akar lain.
            </p>
          )}
          <button type="button" onClick={() => startSession(root)} className="btn-fcc-primary">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Mulai sesi baru
          </button>
        </div>
      ) : current ? (
        <article className="card-fcc space-y-6 p-6 sm:p-8">
          <div className="flex items-center justify-between text-xs text-[#66667a] dark:text-[#9898aa]">
            <span className="font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
              {current.category}
            </span>
            <span>Sisa dalam sesi: {queue.length}</span>
          </div>

          <div className="flex min-h-[9rem] flex-col items-center justify-center gap-4 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-6 text-center dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
            <ArabicText
              text={current}
              variant="word"
              speakable
              className="text-[#0a0a23] dark:text-white"
            />
            {!revealed && (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                className="btn-fcc-secondary"
              >
                <Eye className="h-4 w-4" aria-hidden="true" />
                Lihat arti
              </button>
            )}
          </div>

          {revealed && (
            <div className="space-y-5">
              <p className="text-center text-2xl font-extrabold text-[#0a0a23] dark:text-white">
                {current.meaning}
              </p>

              {current.example && (
                <div className="space-y-1 rounded-[4px] border border-[#d0d0d5] bg-white p-4 text-right dark:border-[#3b3b4f] dark:bg-[#1b1b32]">
                  <ArabicText
                    text={current.example}
                    variant="body"
                    as="p"
                    className="text-[#0a0a23] dark:text-white"
                  />
                  <p className="text-left text-xs text-[#4a4a60] dark:text-[#b0b0be]">
                    {current.example.id}
                  </p>
                </div>
              )}

              {current.root && (
                <div className="space-y-2 border-t border-[#d0d0d5] pt-4 dark:border-[#3b3b4f]">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#66667a] dark:text-[#9898aa]">
                    Akar{' '}
                    <span dir="rtl" lang="ar" className="font-arabic text-base normal-case">
                      {current.root}
                    </span>{' '}
                    · keluarga kata
                  </p>
                  {family.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {family.map((f) => (
                        <span
                          key={f.id}
                          className="inline-flex items-center gap-2 rounded-[4px] border border-[#d0d0d5] px-2.5 py-1 text-sm dark:border-[#3b3b4f]"
                        >
                          <ArabicText text={f} variant="body" className="text-[#0a0a23] dark:text-white" />
                          <span className="text-xs text-[#4a4a60] dark:text-[#b0b0be]">{f.meaning}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
                      Hanya kata ini yang ada di glosarium untuk akar ini.
                    </p>
                  )}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => answer(false)} className="btn-fcc-secondary justify-center">
                  Lupa (1)
                </button>
                <button type="button" onClick={() => answer(true)} className="btn-fcc-primary justify-center">
                  Ingat (2)
                </button>
              </div>
            </div>
          )}
        </article>
      ) : null}

      <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
        Ingat: {stats.remembered} · Lupa: {stats.forgotten} (sesi ini)
      </p>
    </div>
  );
}

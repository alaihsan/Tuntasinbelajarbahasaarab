import type { GlossaryEntry } from '@/types/curriculum';

/** Spaced-repetition state for one glossary word (Leitner boxes). */
export interface CardRecord {
  /** Index into INTERVAL_DAYS. Higher = remembered more times in a row. */
  box: number;
  /** Next day the card is due, as YYYY-MM-DD (local calendar day). */
  due: string;
  /** How many times the card has been answered. */
  seen: number;
  /** How many times the card was forgotten. */
  lapses: number;
}

export type CardRecords = Record<string, CardRecord>;

/** Days until the next review for each box. Box 0 = due again today. */
export const INTERVAL_DAYS = [0, 1, 3, 7, 14] as const;
export const MAX_BOX = INTERVAL_DAYS.length - 1;
/** Max cards per session, so a session stays short enough to finish. */
export const SESSION_SIZE = 20;

/** Today's date in the user's local calendar, as YYYY-MM-DD. */
export function todayLocal(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Adds whole days to a YYYY-MM-DD date string. */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Returns the new record after one answer. Forgetting resets the card to box 0. */
export function nextRecord(
  prev: CardRecord | undefined,
  remembered: boolean,
  today: string
): CardRecord {
  const prevBox = prev?.box ?? 0;
  const box = remembered ? Math.min(prevBox + 1, MAX_BOX) : 0;
  return {
    box,
    due: addDays(today, INTERVAL_DAYS[box]),
    seen: (prev?.seen ?? 0) + 1,
    lapses: (prev?.lapses ?? 0) + (remembered ? 0 : 1),
  };
}

/**
 * Builds the ordered list of card ids for one session.
 * Due cards come first (lowest box first, so weak words are repeated most),
 * then never-seen cards. `root` null means all words.
 */
export function buildQueue(
  entries: GlossaryEntry[],
  records: CardRecords,
  today: string,
  root: string | null
): string[] {
  const pool = entries.filter((e) => root === null || e.root === root);
  const due: { id: string; box: number; due: string }[] = [];
  const fresh: string[] = [];

  for (const e of pool) {
    const r = records[e.id];
    if (!r) {
      fresh.push(e.id);
    } else if (r.due <= today) {
      due.push({ id: e.id, box: r.box, due: r.due });
    }
  }

  due.sort(
    (a, b) => a.box - b.box || a.due.localeCompare(b.due) || a.id.localeCompare(b.id)
  );
  return [...due.map((d) => d.id), ...fresh].slice(0, SESSION_SIZE);
}

/** Roots that have at least one word, with word counts, most words first. */
export function rootOptions(entries: GlossaryEntry[]): { root: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const e of entries) {
    if (e.root) counts.set(e.root, (counts.get(e.root) ?? 0) + 1);
  }
  return Array.from(counts, ([root, count]) => ({ root, count })).sort(
    (a, b) => b.count - a.count || a.root.localeCompare(b.root)
  );
}

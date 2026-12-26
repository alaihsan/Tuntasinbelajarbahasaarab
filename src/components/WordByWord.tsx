import { useSettingsStore } from '@/store/settingsStore';
import type { ArabicPair } from '@/types/curriculum';

interface WordByWordProps {
  text: ArabicPair;
  /** Meaning of each word, in the order the words are written. */
  meanings: string[];
}

/** An Arabic sentence read right to left, with the meaning of each word right under it. */
export function WordByWord({ text, meanings }: WordByWordProps) {
  const showHarakat = useSettingsStore((s) => s.showHarakat);
  const words = (showHarakat ? text.ar : text.ar_no_harakat).split(/\s+/);

  return (
    <ul dir="rtl" className="flex flex-wrap gap-x-1.5 gap-y-2">
      {words.map((word, i) => (
        <li
          key={i}
          className="flex max-w-[10rem] flex-col items-center rounded-[4px] border border-[#d0d0d5] bg-white px-2 pb-1.5 dark:border-[#3b3b4f] dark:bg-[#1b1b32]"
        >
          <span lang="ar" className="arabic-text arabic-body text-[#0a0a23] dark:text-[#f0f0f4]">
            {word}
          </span>
          <span
            dir="ltr"
            className="text-center text-xs leading-snug text-[#3b3b4f] dark:text-[#c8c8d4]"
          >
            {meanings[i]}
          </span>
        </li>
      ))}
    </ul>
  );
}

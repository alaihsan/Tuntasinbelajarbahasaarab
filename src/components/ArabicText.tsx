import { Volume2 } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { isSpeechSupported, speakArabic } from '@/lib/speech';
import type { ArabicPair } from '@/types/curriculum';

type ArabicVariant = 'body' | 'example' | 'word' | 'display';

interface ArabicTextProps {
  text: ArabicPair;
  variant?: ArabicVariant;
  as?: 'span' | 'p' | 'div' | 'h1' | 'h2' | 'h3';
  className?: string;
  speakable?: boolean;
}

const VARIANT_CLASSES: Record<ArabicVariant, string> = {
  body: 'arabic-text arabic-body',
  example: 'arabic-text arabic-example',
  word: 'arabic-text arabic-word',
  display: 'arabic-display arabic-example',
};

export function ArabicText({
  text,
  variant = 'body',
  as: Component = 'span',
  className = '',
  speakable = false,
}: ArabicTextProps) {
  const showHarakat = useSettingsStore((s) => s.showHarakat);
  const content = showHarakat ? text.ar : text.ar_no_harakat;

  if (!speakable) {
    return (
      <Component
        dir="rtl"
        lang="ar"
        className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
      >
        {content}
      </Component>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <Component
        dir="rtl"
        lang="ar"
        className={`${VARIANT_CLASSES[variant]} ${className}`.trim()}
      >
        {content}
      </Component>
      {isSpeechSupported() && (
        <button
          type="button"
          onClick={() => speakArabic(text.ar)}
          aria-label={`Dengarkan pelafalan ${text.ar_no_harakat}`}
          title="Dengarkan pelafalan"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-[#d0d0d5] text-[#1b1b32] transition-colors hover:border-[#f1be32] hover:text-[#0a0a23] dark:border-[#3b3b4f] dark:text-[#d0d0d5] dark:hover:border-[#f1be32] dark:hover:text-[#f1be32]"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { isSpeechSupported, speakArabic, stopSpeaking } from '@/lib/speech';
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const speakingRef = useRef(false);

  // Stop only the speech this word started, and only when it leaves the page.
  useEffect(() => {
    return () => {
      if (speakingRef.current) stopSpeaking();
    };
  }, []);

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

  const finish = () => {
    speakingRef.current = false;
    setIsSpeaking(false);
  };

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      finish();
      return;
    }
    setSpeechError(null);
    speakingRef.current = true;
    setIsSpeaking(true);
    speakArabic(text.ar, 0.85, {
      onEnd: finish,
      onError: (reason) => {
        finish();
        setSpeechError(
          reason === 'language-unavailable' || reason === 'voice-unavailable'
            ? 'Perangkat ini belum punya suara bahasa Arab. Pasang paket bahasa Arab di pengaturan sistem, lalu muat ulang halaman.'
            : reason === 'not-allowed'
              ? 'Browser memblokir suara. Tekan tombol suara sekali lagi.'
              : 'Suara gagal diputar. Coba lagi.'
        );
      },
    });
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-[4px] transition-colors ${
        isSpeaking ? 'bg-[#f1be32]/20 px-1.5 ring-1 ring-[#f1be32]' : ''
      }`}
    >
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
          onClick={handleToggleSpeak}
          aria-pressed={isSpeaking}
          aria-label={
            isSpeaking
              ? `Hentikan pelafalan ${text.ar_no_harakat}`
              : `Dengarkan pelafalan ${text.ar_no_harakat}`
          }
          title={isSpeaking ? 'Hentikan suara' : 'Dengarkan pelafalan'}
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border transition-colors ${
            isSpeaking
              ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
              : 'border-[#d0d0d5] text-[#1b1b32] hover:border-[#f1be32] hover:text-[#0a0a23] dark:border-[#3b3b4f] dark:text-[#d0d0d5] dark:hover:border-[#f1be32] dark:hover:text-[#f1be32]'
          }`}
        >
          {isSpeaking ? (
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      )}
      {speechError && (
        <span role="alert" className="max-w-xs text-xs font-medium text-[#a41c1c] dark:text-[#f87171]">
          {speechError}
        </span>
      )}
    </span>
  );
}

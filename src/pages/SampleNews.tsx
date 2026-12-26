import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Info, Newspaper, Pause, Play, Square, Volume2 } from 'lucide-react';
import sampleNewsData from '@/data/sampleNews.json';
import type { SampleNewsArticle } from '@/types/curriculum';
import { useSettingsStore } from '@/store/settingsStore';
import {
  isSpeechSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakQueue,
  splitArabicSentences,
  stopSpeaking,
  type SpeechItem,
} from '@/lib/speech';
import { ArabicText } from '@/components/ArabicText';

const article = sampleNewsData as SampleNewsArticle;

export default function SampleNews() {
  const showHarakat = useSettingsStore((s) => s.showHarakat);
  const [showTranslations, setShowTranslations] = useState(false);
  const [playbackState, setPlaybackState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [rate, setRate] = useState<number>(0.85);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  // Build sequential queue: title + every sentence of all 10 paragraphs
  const speechItems = useMemo<SpeechItem[]>(() => {
    const items: SpeechItem[] = [
      {
        id: 'title',
        text: article.title.ar,
        label: 'Judul Berita',
      },
    ];

    article.paragraphs.forEach((para, pIdx) => {
      const arSentences = splitArabicSentences(para.ar);
      arSentences.forEach((sentence, sIdx) => {
        items.push({
          id: `${para.id}-s${sIdx}`,
          text: sentence,
          label: `Paragraf ${pIdx + 1} · Kalimat ${sIdx + 1}`,
        });
      });
    });

    return items;
  }, []);

  const startFromIndex = (index: number, customRate = rate) => {
    if (!isSpeechSupported()) return;
    setAutoplayBlocked(false);
    setPlaybackState('playing');
    speakQueue(speechItems, index, customRate, {
      onStart: (item) => {
        setActiveItemId(item.id);
        setActiveLabel(item.label ?? '');
        const paraKey = item.id === 'title' ? 'title' : item.id.split('-s')[0];
        const el = sectionRefs.current[paraKey];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      },
      onEnd: () => {
        setPlaybackState('idle');
        setActiveItemId(null);
        setActiveLabel('');
      },
      onError: (err) => {
        if (err === 'not-allowed') {
          setAutoplayBlocked(true);
        }
        setPlaybackState('idle');
        setActiveItemId(null);
        setActiveLabel('');
      },
    });
  };

  // Attempt automatic playback on page entry and clean up on unmount
  useEffect(() => {
    if (isSpeechSupported()) {
      startFromIndex(0, 0.85);
    }
    return () => {
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlayOrResume = () => {
    if (playbackState === 'paused') {
      resumeSpeaking();
      setPlaybackState('playing');
    } else {
      startFromIndex(0);
    }
  };

  const handlePause = () => {
    pauseSpeaking();
    setPlaybackState('paused');
  };

  const handleStop = () => {
    stopSpeaking();
    setPlaybackState('idle');
    setActiveItemId(null);
    setActiveLabel('');
  };

  const handlePlayParagraph = (paraId: string) => {
    const idx = speechItems.findIndex((item) => item.id.startsWith(`${paraId}-s`));
    if (idx >= 0) {
      startFromIndex(idx);
    }
  };

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    if (playbackState === 'playing' && activeItemId) {
      const currentIndex = speechItems.findIndex((item) => item.id === activeItemId);
      if (currentIndex >= 0) {
        startFromIndex(currentIndex, newRate);
      }
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-10">
      {/* Explicit fictional disclaimer */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-[4px] border border-[#f1be32] bg-[#f1be32]/10 p-4 text-sm text-[#1b1b32] dark:text-[#e8e8ed]"
      >
        <Info
          className="mt-0.5 h-5 w-5 shrink-0 text-[#856404] dark:text-[#f1be32]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">{article.disclaimer}</p>
      </div>

      {/* Continuous Audio Player Bar */}
      {isSpeechSupported() && (
        <div
          aria-label="Pemutar audio contoh berita"
          className="card-fcc sticky top-[76px] z-20 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[#f1be32] p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-2">
            {playbackState === 'playing' ? (
              <button
                type="button"
                onClick={handlePause}
                aria-label="Jeda bacaan audio"
                className="btn-fcc-primary py-1.5 text-xs sm:text-sm"
              >
                <Pause className="h-4 w-4" aria-hidden="true" />
                Jeda
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePlayOrResume}
                aria-label={
                  playbackState === 'paused'
                    ? 'Lanjutkan bacaan audio'
                    : 'Putar audio otomatis dari awal sampai selesai'
                }
                className="btn-fcc-primary py-1.5 text-xs sm:text-sm"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                {playbackState === 'paused'
                  ? 'Lanjutkan'
                  : 'Putar Semua (Otomatis)'}
              </button>
            )}

            {playbackState !== 'idle' && (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Hentikan bacaan audio"
                className="btn-fcc-secondary py-1.5 text-xs sm:text-sm"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                Stop
              </button>
            )}

            {/* Live speaker indicator */}
            {activeLabel ? (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#f1be32]/20 px-2.5 py-1 text-xs font-semibold text-[#0a0a23] dark:text-[#f1be32]"
              >
                <Volume2 className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                Sedang dibaca: {activeLabel}
              </span>
            ) : autoplayBlocked ? (
              <span className="text-xs text-[#66667a] dark:text-[#9898aa]">
                Browser menahan putar otomatis. Klik &ldquo;Putar Semua&rdquo; untuk mulai.
              </span>
            ) : (
              <span className="text-xs text-[#66667a] dark:text-[#9898aa]">
                Audio akan berjalan otomatis berurutan sampai paragraf 10 selesai.
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#66667a] dark:text-[#9898aa]">Kecepatan:</span>
            {[0.75, 0.85, 1].map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => handleRateChange(spd)}
                aria-pressed={rate === spd}
                className={`rounded-[4px] border px-2 py-1 text-xs font-semibold ${
                  rate === spd
                    ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
                    : 'border-[#d0d0d5] text-[#3b3b4f] dark:border-[#3b3b4f] dark:text-[#d0d0d5]'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Article */}
      <article className="card-fcc space-y-6 p-6 sm:p-8">
        <header
          ref={(el) => {
            sectionRefs.current['title'] = el;
          }}
          className={`space-y-4 rounded-[4px] border-b border-[#d0d0d5] pb-6 transition-colors dark:border-[#3b3b4f] ${
            activeItemId === 'title'
              ? 'bg-[#f1be32]/15 p-4 ring-2 ring-[#f1be32]'
              : ''
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              {article.category}
            </span>

            <button
              type="button"
              onClick={() => setShowTranslations((v) => !v)}
              aria-pressed={showTranslations}
              className="btn-fcc-secondary py-1.5 text-xs"
            >
              {showTranslations ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Sembunyikan Terjemahan
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  Tampilkan Terjemahan
                </>
              )}
            </button>
          </div>

          <div className="space-y-2 text-right">
            <ArabicText
              text={article.title}
              variant="display"
              as="h1"
              className="font-bold text-[#0a0a23] dark:text-white"
            />
            <div className="text-sm text-[#66667a] dark:text-[#9898aa]">
              <ArabicText text={article.dateline} variant="body" />
            </div>
          </div>

          {showTranslations && (
            <p className="text-sm font-semibold text-[#3b3b4f] dark:text-[#d0d0d5]">
              {article.titleId}
            </p>
          )}
        </header>

        {/* 10 Paragraphs with sentence-level live speaker marker */}
        <div className="space-y-5">
          {article.paragraphs.map((para, idx) => {
            const isParaActive = Boolean(activeItemId?.startsWith(`${para.id}-s`));
            const displaySentences = splitArabicSentences(
              showHarakat ? para.ar : para.ar_no_harakat
            );

            return (
              <section
                key={para.id}
                ref={(el) => {
                  sectionRefs.current[para.id] = el;
                }}
                className={`space-y-2.5 rounded-[4px] border-l-4 p-4 transition-all ${
                  isParaActive
                    ? 'border-l-[#f1be32] bg-[#f1be32]/10 ring-1 ring-[#f1be32]/60'
                    : 'border-l-transparent border-b border-b-[#e5e6e8] dark:border-b-[#2a2a40]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#66667a] dark:text-[#9898aa]">
                      Paragraf {idx + 1} dari {article.paragraphs.length}
                    </span>
                    {isParaActive && (
                      <span className="inline-flex items-center gap-1 rounded bg-[#f1be32] px-2 py-0.5 text-[11px] font-bold text-[#0a0a23]">
                        <Volume2 className="h-3 w-3 animate-pulse" aria-hidden="true" />
                        Sedang dibaca
                      </span>
                    )}
                  </div>

                  {isSpeechSupported() && (
                    <button
                      type="button"
                      onClick={() => handlePlayParagraph(para.id)}
                      aria-label={`Putar mulai dari paragraf ${idx + 1} sampai selesai`}
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[#d0d0d5] px-2.5 py-1 text-xs font-medium text-[#1b1b32] transition-colors hover:border-[#f1be32] dark:border-[#3b3b4f] dark:text-[#d0d0d5]"
                    >
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Putar dari sini
                    </button>
                  )}
                </div>

                <p
                  dir="rtl"
                  lang="ar"
                  className="arabic-text arabic-body text-right text-[#0a0a23] dark:text-[#f0f0f4]"
                >
                  {displaySentences.map((sentence, sIdx) => {
                    const sentenceId = `${para.id}-s${sIdx}`;
                    const isSentenceActive = activeItemId === sentenceId;
                    return (
                      <span
                        key={sentenceId}
                        className={`rounded px-1 transition-colors ${
                          isSentenceActive
                            ? 'bg-[#f1be32]/40 text-[#0a0a23] dark:bg-[#f1be32]/30 dark:text-white'
                            : ''
                        }`}
                      >
                        {sentence}{' '}
                      </span>
                    );
                  })}
                </p>

                {showTranslations && (
                  <p className="rounded-[4px] bg-[#f5f6f7] p-3 text-sm leading-relaxed text-[#3b3b4f] dark:bg-[#0a0a23] dark:text-[#c8c8d4]">
                    {para.translationId}
                  </p>
                )}
              </section>
            );
          })}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#d0d0d5] pt-5 dark:border-[#3b3b4f]">
          <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
            Gunakan tombol Harakat di bagian atas untuk berlatih membaca tanpa baris.
          </p>
          <Link to="/learn" className="btn-fcc-primary text-sm">
            Kembali ke Kurikulum
          </Link>
        </footer>
      </article>
    </div>
  );
}

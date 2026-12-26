import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Info,
  Newspaper,
  Pause,
  Play,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import { getModuleById } from '@/data/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { useSettingsStore } from '@/store/settingsStore';
import {
  evaluateTranslation,
  MIN_SUMMARY_WORDS,
  type FuzzyMatchResult,
} from '@/lib/fuzzyMatch';
import {
  isSpeechSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakQueue,
  speechErrorMessage,
  splitArabicSentences,
  stopSpeaking,
  type SpeechItem,
} from '@/lib/speech';
import { ArabicText } from '@/components/ArabicText';
import { CurriculumSidebar } from '@/components/CurriculumSidebar';

export default function Project() {
  const { moduleId = '' } = useParams();
  const module = getModuleById(moduleId);
  const isUnlocked = useProgressStore((s) => s.isModuleUnlocked(moduleId));
  const recordProjectPass = useProgressStore((s) => s.recordProjectPass);
  const showHarakat = useSettingsStore((s) => s.showHarakat);

  const [translation, setTranslation] = useState('');
  const [result, setResult] = useState<FuzzyMatchResult | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [playbackState, setPlaybackState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [activeLabel, setActiveLabel] = useState<string>('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const paraRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const project = module?.project;

  const speechItems = useMemo<SpeechItem[]>(() => {
    if (!project) return [];
    const items: SpeechItem[] = [
      { id: 'title', text: project.articleTitle.ar, label: 'Judul Berita' },
    ];
    if (project.articleParagraphs && project.articleParagraphs.length > 0) {
      project.articleParagraphs.forEach((para, pIdx) => {
        splitArabicSentences(para.ar).forEach((sentence, sIdx) => {
          items.push({
            id: `${para.id}-s${sIdx}`,
            text: sentence,
            label: `Paragraf ${pIdx + 1} · Kalimat ${sIdx + 1}`,
          });
        });
      });
    } else {
      items.push({ id: 'body', text: project.articleBody.ar, label: 'Isi Berita' });
    }
    return items;
  }, [project]);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  if (!module || !isUnlocked) {
    return <Navigate to="/learn" replace />;
  }

  if (!project) {
    return <Navigate to={`/learn/${module.id}/theory`} replace />;
  }

  const startFromIndex = (idx: number) => {
    if (!isSpeechSupported() || speechItems.length === 0) return;
    setSpeechError(null);
    speakQueue(speechItems, idx, 0.85, {
      onStart: (item) => {
        setPlaybackState('playing');
        setActiveItemId(item.id);
        setActiveLabel(item.label ?? '');
        const key = item.id === 'title' ? 'title' : item.id.split('-s')[0];
        paraRefs.current[key]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
      onEnd: () => {
        setPlaybackState('idle');
        setActiveItemId(null);
        setActiveLabel('');
      },
      onError: (reason) => {
        setSpeechError(speechErrorMessage(reason));
        setPlaybackState('idle');
        setActiveItemId(null);
        setActiveLabel('');
      },
    });
  };

  // Keyword check is only an aid: it needs enough words and a good score.
  const keywordsOk = (r: FuzzyMatchResult | null) =>
    r !== null && r.enoughWords && r.score >= project.passThreshold;

  const handleEvaluate = () => {
    const evaluation = evaluateTranslation(
      translation,
      project.referenceTranslation,
      project.keyConcepts
    );
    setResult(evaluation);
    setConfirmed(false);
  };

  // The badge needs the learner's own confirmation after comparing with the reference.
  const handleConfirm = (checked: boolean) => {
    setConfirmed(checked);
    if (checked && keywordsOk(result)) {
      recordProjectPass(module.id, project.badgeName);
    }
  };

  const passed = result !== null && keywordsOk(result) && confirmed;
  const referenceParagraphs = project.referenceParagraphs ?? [project.referenceTranslation];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="card-fcc sticky top-24 p-4">
            <CurriculumSidebar module={module} activeStep="project" />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-9">
          <div className="card-fcc space-y-5 p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#856404] dark:text-[#f1be32]">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              Proyek Akhir · Modul {module.number}
            </div>
            <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white">
              {project.title}
            </h1>
            <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              {project.instructions}
            </p>

            {project.disclaimer && (
              <div
                role="note"
                className="flex items-start gap-2.5 rounded-[4px] border border-[#f1be32] bg-[#f1be32]/10 p-3.5 text-xs text-[#1b1b32] dark:text-[#e8e8ed]"
              >
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#856404] dark:text-[#f1be32]"
                  aria-hidden="true"
                />
                <p className="leading-relaxed">{project.disclaimer}</p>
              </div>
            )}

            {/* Continuous Audio Controls */}
            {isSpeechSupported() && (
              <div className="flex flex-wrap items-center gap-2 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-3 dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
                {playbackState === 'playing' ? (
                  <button
                    type="button"
                    onClick={() => {
                      pauseSpeaking();
                      setPlaybackState('paused');
                    }}
                    className="btn-fcc-primary py-1.5 text-xs"
                  >
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    Jeda
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (playbackState === 'paused') {
                        resumeSpeaking();
                        setPlaybackState('playing');
                      } else {
                        startFromIndex(0);
                      }
                    }}
                    className="btn-fcc-primary py-1.5 text-xs"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {playbackState === 'paused' ? 'Lanjutkan' : 'Putar Semua (Otomatis)'}
                  </button>
                )}

                {playbackState !== 'idle' && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setPlaybackState('idle');
                      setActiveItemId(null);
                      setActiveLabel('');
                    }}
                    className="btn-fcc-secondary py-1.5 text-xs"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Stop
                  </button>
                )}

                {activeLabel && (
                  <span
                    role="status"
                    aria-live="polite"
                    className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#f1be32]/20 px-2.5 py-1 text-xs font-semibold text-[#0a0a23] dark:text-[#f1be32]"
                  >
                    <Volume2 className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                    Sedang dibaca: {activeLabel}
                  </span>
                )}
                {speechError && (
                  <span
                    role="alert"
                    className="text-xs font-medium text-[#a41c1c] dark:text-[#f87171]"
                  >
                    {speechError}
                  </span>
                )}
              </div>
            )}

            {/* Arabic News Article (10 paragraphs) */}
            <article className="space-y-5 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-6 text-right dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
              <div
                ref={(el) => {
                  paraRefs.current['title'] = el;
                }}
                className={`space-y-2 rounded-[4px] border-b border-[#d0d0d5] pb-4 dark:border-[#3b3b4f] ${
                  activeItemId === 'title' ? 'bg-[#f1be32]/20 p-3 ring-1 ring-[#f1be32]' : ''
                }`}
              >
                <ArabicText
                  text={project.articleTitle}
                  variant="display"
                  as="h2"
                  className="font-bold text-[#0a0a23] dark:text-white"
                />
                {project.dateline && (
                  <div className="text-sm text-[#66667a] dark:text-[#9898aa]">
                    <ArabicText text={project.dateline} variant="body" />
                  </div>
                )}
              </div>

              {project.articleParagraphs && project.articleParagraphs.length > 0 ? (
                <div className="space-y-4">
                  {project.articleParagraphs.map((para, idx) => {
                    const isParaActive = Boolean(activeItemId?.startsWith(`${para.id}-s`));
                    const sentences = splitArabicSentences(
                      showHarakat ? para.ar : para.ar_no_harakat
                    );
                    return (
                      <div
                        key={para.id}
                        ref={(el) => {
                          paraRefs.current[para.id] = el;
                        }}
                        className={`space-y-1.5 rounded-[4px] border-l-4 p-3 transition-colors ${
                          isParaActive
                            ? 'border-l-[#f1be32] bg-[#f1be32]/15'
                            : 'border-l-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
                            Paragraf {idx + 1}
                            {isParaActive ? ' · Sedang dibaca' : ''}
                          </span>
                          {isSpeechSupported() && (
                            <button
                              type="button"
                              onClick={() => {
                                const firstIdx = speechItems.findIndex((i) =>
                                  i.id.startsWith(`${para.id}-s`)
                                );
                                if (firstIdx >= 0) startFromIndex(firstIdx);
                              }}
                              aria-label={`Putar mulai dari paragraf ${idx + 1}`}
                              className="inline-flex items-center gap-1 text-xs text-[#856404] hover:underline dark:text-[#f1be32]"
                            >
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Putar dari sini
                            </button>
                          )}
                        </div>
                        <p
                          dir="rtl"
                          lang="ar"
                          className="arabic-text arabic-body text-[#1b1b32] dark:text-[#e8e8ed]"
                        >
                          {sentences.map((s, sIdx) => {
                            const sId = `${para.id}-s${sIdx}`;
                            const active = activeItemId === sId;
                            return (
                              <span
                                key={sId}
                                className={`rounded px-1 ${
                                  active ? 'bg-[#f1be32]/40 dark:bg-[#f1be32]/30' : ''
                                }`}
                              >
                                {s}{' '}
                              </span>
                            );
                          })}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <ArabicText
                  text={project.articleBody}
                  variant="example"
                  as="p"
                  speakable
                  className="text-[#1b1b32] dark:text-[#e8e8ed]"
                />
              )}
            </article>

            {/* Translation Input */}
            <div className="space-y-2">
              <label
                htmlFor="translation-input"
                className="block text-sm font-semibold text-[#0a0a23] dark:text-white"
              >
                Terjemahan atau Ringkasan Bahasa Indonesia Anda:
              </label>
              <textarea
                id="translation-input"
                rows={5}
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                placeholder="Tulis inti berita atau terjemahan teks di atas dengan bahasa Indonesia..."
                className="w-full rounded-[4px] border border-[#d0d0d5] bg-white p-3.5 text-sm text-[#0a0a23] focus:border-[#f1be32] focus:outline-none dark:border-[#3b3b4f] dark:bg-[#0a0a23] dark:text-white"
              />
            </div>

            <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
              Pemeriksaan kata kunci hanya alat bantu. Lencana diberikan setelah Anda
              membandingkan tulisan dengan terjemahan acuan dan mengonfirmasinya sendiri.
            </p>
            <button
              type="button"
              disabled={!translation.trim()}
              onClick={handleEvaluate}
              className="btn-fcc-primary"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Periksa Terjemahan
            </button>

            {result && (
              <div
                className={`rounded-[4px] border-l-4 p-5 ${
                  passed
                    ? 'border-[#1b7f3b] bg-[#1b7f3b]/10 dark:bg-[#1b7f3b]/20'
                    : 'border-[#a41c1c] bg-[#a41c1c]/10 dark:bg-[#a41c1c]/20'
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {passed ? (
                    <>
                      <Award className="h-5 w-5 text-[#1b7f3b] dark:text-[#4ade80]" />
                      <span className="text-[#1b7f3b] dark:text-[#4ade80]">
                        Lulus. Anda meraih lencana &ldquo;{project.badgeName}&rdquo;
                      </span>
                    </>
                  ) : (
                    <span className="text-[#a41c1c] dark:text-[#f87171]">
                      Belum memenuhi batas lulus ({Math.round(project.passThreshold * 100)}%).
                      Silakan lengkapi terjemahan Anda.
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm">
                  Kata Anda: <strong>{result.wordCount}</strong> (minimal {MIN_SUMMARY_WORDS}).
                  Kata kunci yang tercakup:{' '}
                  <strong>
                    {result.matchedConcepts.length} dari {project.keyConcepts.length}
                  </strong>
                  .
                </p>

                {!result.enoughWords && (
                  <p className="mt-2 text-sm">
                    Tulisan masih terlalu pendek. Ringkas setiap paragraf dalam satu atau dua
                    kalimat.
                  </p>
                )}

                {result.missingConcepts.length > 0 && (
                  <p className="mt-2 text-xs text-[#4a4a60] dark:text-[#d0d0d5]">
                    Coba perjelas bagian: <strong>{result.missingConcepts.join(', ')}</strong>
                  </p>
                )}

                <div className="mt-4 space-y-2 border-t border-[#d0d0d5] pt-3 text-sm dark:border-[#3b3b4f]">
                  <p className="font-semibold">
                    Terjemahan Acuan (bandingkan dengan tulisan Anda per paragraf):
                  </p>
                  {referenceParagraphs.map((p, i) => (
                    <p key={i} className="leading-relaxed">
                      <span className="font-semibold">Paragraf {i + 1}.</span> {p}
                    </p>
                  ))}
                </div>

                {keywordsOk(result) && (
                  <label className="mt-4 flex items-start gap-2 text-sm font-semibold">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(e) => handleConfirm(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[#f1be32]"
                    />
                    <span>
                      Saya sudah membandingkan tulisan saya dengan terjemahan acuan dan memahami
                      isi setiap paragraf.
                    </span>
                  </label>
                )}

                {passed && (
                  <div className="mt-3">
                    <Link to="/progress" className="btn-fcc-primary mt-2">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      Lihat Lencana di Progres
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

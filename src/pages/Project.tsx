import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Award, CheckCircle2, Info, Newspaper, Send } from 'lucide-react';
import { getModuleById } from '@/data/curriculum';
import { useProgressStore } from '@/store/progressStore';
import { evaluateTranslation, type FuzzyMatchResult } from '@/lib/fuzzyMatch';
import { ArabicText } from '@/components/ArabicText';
import { CurriculumSidebar } from '@/components/CurriculumSidebar';

export default function Project() {
  const { moduleId = '' } = useParams();
  const module = getModuleById(moduleId);
  const isUnlocked = useProgressStore((s) => s.isModuleUnlocked(moduleId));
  const recordProjectPass = useProgressStore((s) => s.recordProjectPass);

  const [translation, setTranslation] = useState('');
  const [result, setResult] = useState<FuzzyMatchResult | null>(null);

  if (!module || !isUnlocked) {
    return <Navigate to="/learn" replace />;
  }

  if (!module.project) {
    return <Navigate to={`/learn/${module.id}/theory`} replace />;
  }

  const project = module.project;

  const handleEvaluate = () => {
    const evaluation = evaluateTranslation(
      translation,
      project.referenceTranslation,
      project.keyConcepts
    );
    setResult(evaluation);
    if (evaluation.score >= project.passThreshold) {
      recordProjectPass(module.id, project.badgeName);
    }
  };

  const passed = result !== null && result.score >= project.passThreshold;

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

            {/* Arabic News Article (10 paragraphs) */}
            <article className="space-y-5 rounded-[4px] border border-[#d0d0d5] bg-[#f5f6f7] p-6 text-right dark:border-[#3b3b4f] dark:bg-[#0a0a23]">
              <div className="space-y-2 border-b border-[#d0d0d5] pb-4 dark:border-[#3b3b4f]">
                <ArabicText
                  text={project.articleTitle}
                  variant="display"
                  as="h2"
                  speakable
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
                  {project.articleParagraphs.map((para, idx) => (
                    <div key={para.id} className="space-y-1">
                      <p className="text-left text-xs text-[#66667a] dark:text-[#9898aa]">
                        Paragraf {idx + 1}
                      </p>
                      <ArabicText
                        text={para}
                        variant="body"
                        as="p"
                        speakable
                        className="text-[#1b1b32] dark:text-[#e8e8ed]"
                      />
                    </div>
                  ))}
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
                  Kecocokan makna: <strong>{Math.round(result.score * 100)}%</strong>
                </p>

                {result.missingConcepts.length > 0 && (
                  <p className="mt-2 text-xs text-[#4a4a60] dark:text-[#d0d0d5]">
                    Bagian yang belum tercakup:{' '}
                    <strong>{result.missingConcepts.join(', ')}</strong>
                  </p>
                )}

                {passed && (
                  <div className="mt-3 space-y-2 border-t border-[#1b7f3b]/30 pt-3 text-sm">
                    <p className="font-semibold">Terjemahan Acuan:</p>
                    <p className="leading-relaxed">{project.referenceTranslation}</p>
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

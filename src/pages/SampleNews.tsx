import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Info, Newspaper } from 'lucide-react';
import sampleNewsData from '@/data/sampleNews.json';
import type { SampleNewsArticle } from '@/types/curriculum';
import { ArabicText } from '@/components/ArabicText';

const article = sampleNewsData as SampleNewsArticle;

export default function SampleNews() {
  const [showTranslations, setShowTranslations] = useState(false);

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

      {/* Article Header */}
      <article className="card-fcc space-y-6 p-6 sm:p-8">
        <header className="space-y-4 border-b border-[#d0d0d5] pb-6 dark:border-[#3b3b4f]">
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
              speakable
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

        {/* 10 Paragraphs */}
        <div className="space-y-6">
          {article.paragraphs.map((para, idx) => (
            <section
              key={para.id}
              className="space-y-2.5 border-b border-[#e5e6e8] pb-5 last:border-b-0 last:pb-0 dark:border-[#2a2a40]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#66667a] dark:text-[#9898aa]">
                  Paragraf {idx + 1} dari {article.paragraphs.length}
                </span>
              </div>

              <div className="text-right">
                <ArabicText
                  text={para}
                  variant="body"
                  as="p"
                  speakable
                  className="text-[#0a0a23] dark:text-[#f0f0f4]"
                />
              </div>

              {showTranslations && (
                <p className="rounded-[4px] bg-[#f5f6f7] p-3 text-sm leading-relaxed text-[#3b3b4f] dark:bg-[#0a0a23] dark:text-[#c8c8d4]">
                  {para.id}
                </p>
              )}
            </section>
          ))}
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

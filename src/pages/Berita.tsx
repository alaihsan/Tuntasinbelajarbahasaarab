import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CloudRain,
  Handshake,
  HeartPulse,
  Info,
  Leaf,
  LifeBuoy,
  MessageSquareQuote,
  MessagesSquare,
  MoonStar,
  Newspaper,
  PawPrint,
  Plane,
  Satellite,
  Scale,
  School,
  Smartphone,
  TrafficCone,
  TrendingDown,
  Trophy,
  UtensilsCrossed,
  Vote,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import { ArabicText } from '@/components/ArabicText';
import { BERITA, DIALOG, LEVELS, type Kalimat, type Level } from '@/lib/berita';

const ICONS: Record<string, LucideIcon> = {
  cuaca: CloudRain,
  olahraga: Trophy,
  pendidikan: School,
  kesehatan: HeartPulse,
  'lalu-lintas': TrafficCone,
  kuliner: UtensilsCrossed,
  hewan: PawPrint,
  ekonomi: TrendingDown,
  pariwisata: Plane,
  teknologi: Smartphone,
  budaya: BookOpen,
  lingkungan: Leaf,
  agama: MoonStar,
  pertanian: Wheat,
  politik: Vote,
  diplomasi: Handshake,
  hukum: Scale,
  bencana: LifeBuoy,
  sains: Satellite,
  opini: MessageSquareQuote,
};

const chipClass = (active: boolean) =>
  `inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
    active
      ? 'border-[#f1be32] bg-[#f1be32] text-[#0a0a23]'
      : 'border-[#d0d0d5] bg-white text-[#3b3b4f] hover:border-[#f1be32] dark:border-[#3b3b4f] dark:bg-[#1b1b32] dark:text-[#d0d0d5]'
  }`;

interface CardProps {
  to: string;
  icon: LucideIcon;
  kind: string;
  judul: Kalimat;
  children: ReactNode;
}

function Card({ to, icon: Icon, kind, judul, children }: CardProps) {
  return (
    <Link
      to={to}
      className="card-fcc flex flex-col gap-2 p-4 transition-colors hover:border-[#f1be32] focus-visible:border-[#f1be32] dark:hover:border-[#f1be32]"
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#856404] dark:text-[#f1be32]">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {kind}
      </span>
      <ArabicText
        text={judul}
        variant="body"
        as="div"
        className="text-right font-bold text-[#0a0a23] dark:text-white"
      />
      <span className="mt-auto text-sm leading-relaxed text-[#4a4a60] dark:text-[#b0b0be]">
        {children}
      </span>
    </Link>
  );
}

/** Directory of short news texts and dialogues, grouped by level. */
export default function Berita() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('isi') === 'dialog' ? 'dialog' : 'berita';
  const chosen = LEVELS.find((l) => l.id === params.get('level'))?.id ?? null;

  // The choice lives in the URL, so Back from a text returns to the same list.
  const choose = (nextTab: 'berita' | 'dialog', level: Level | null) => {
    const next: Record<string, string> = {};
    if (nextTab === 'dialog') next.isi = 'dialog';
    if (level) next.level = level;
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:py-10">
      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-[#0a0a23] dark:text-white sm:text-3xl">
          Berita & Dialog
        </h1>
        <p className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
          {BERITA.length} jenis berita dan {DIALOG.length} contoh dialog, dari yang mudah ke yang
          sulit. Mulai dari Dasar, dan naik kalau bacaannya sudah terasa ringan.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Pilih isi" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={tab === 'berita'}
            onClick={() => choose('berita', chosen)}
            className={chipClass(tab === 'berita')}
          >
            <Newspaper className="h-4 w-4" aria-hidden="true" />
            Berita ({BERITA.length})
          </button>
          <button
            type="button"
            aria-pressed={tab === 'dialog'}
            onClick={() => choose('dialog', chosen)}
            className={chipClass(tab === 'dialog')}
          >
            <MessagesSquare className="h-4 w-4" aria-hidden="true" />
            Dialog ({DIALOG.length})
          </button>
        </div>
        <div role="group" aria-label="Filter level" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={!chosen}
            onClick={() => choose(tab, null)}
            className={chipClass(!chosen)}
          >
            Semua level
          </button>
          {LEVELS.map((level) => (
            <button
              key={level.id}
              type="button"
              aria-pressed={chosen === level.id}
              onClick={() => choose(tab, level.id)}
              className={chipClass(chosen === level.id)}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {LEVELS.filter((level) => !chosen || level.id === chosen).map((level) => {
        const news = BERITA.filter((item) => item.level === level.id);
        const dialogues = DIALOG.filter((item) => item.level === level.id);
        return (
          <section key={level.id} aria-labelledby={`level-${level.id}`} className="space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-3 border-b border-[#d0d0d5] pb-2 dark:border-[#3b3b4f]">
              <h2
                id={`level-${level.id}`}
                className="text-lg font-bold text-[#0a0a23] dark:text-white"
              >
                {level.label}
              </h2>
              <p className="text-xs text-[#66667a] dark:text-[#9898aa]">
                {tab === 'berita' ? `${news.length} berita` : `${dialogues.length} dialog`}.{' '}
                {level.ciri}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tab === 'berita'
                ? news.map((item) => (
                    <Card
                      key={item.id}
                      to={`/berita/${item.id}`}
                      icon={ICONS[item.id] ?? Newspaper}
                      kind={item.jenis}
                      judul={item.judul}
                    >
                      {item.judul.arti}
                    </Card>
                  ))
                : dialogues.map((item) => (
                    <Card
                      key={item.id}
                      to={`/berita/dialog/${item.id}`}
                      icon={MessagesSquare}
                      kind={item.tema}
                      judul={item.judul}
                    >
                      {item.situasi}
                    </Card>
                  ))}
            </div>
          </section>
        );
      })}

      {tab === 'berita' && (
        <Link
          to="/berita/panjang"
          className="card-fcc flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-[#f1be32] p-5 transition-colors hover:border-[#f1be32]"
        >
          <span>
            <span className="block font-bold text-[#0a0a23] dark:text-white">
              Tantangan: berita panjang 10 paragraf
            </span>
            <span className="text-sm text-[#4a4a60] dark:text-[#b0b0be]">
              Rapat dewan menteri tentang transportasi dan sekolah.
            </span>
          </span>
          <Newspaper className="h-5 w-5 text-[#f1be32]" aria-hidden="true" />
        </Link>
      )}

      <p className="flex items-start gap-2 text-xs leading-relaxed text-[#66667a] dark:text-[#9898aa]">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Semua berita dan dialog di sini fiktif, ditulis AI untuk latihan membaca. Nama, angka, dan
        peristiwanya tidak nyata.
      </p>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BookA,
  BookOpen,
  BarChart3,
  Languages,
  Layers,
  Library,
  Moon,
  Sun,
  GraduationCap,
  Newspaper,
} from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { useProgressStore } from '@/store/progressStore';
import { stopSpeaking } from '@/lib/speech';
import { ProgressBar } from './ProgressBar';

const NAV = [
  { to: '/learn', label: 'Kurikulum', icon: BookOpen },
  { to: '/materi', label: 'Materi', icon: Library },
  { to: '/berita', label: 'Berita', icon: Newspaper },
  { to: '/kamus', label: 'Kamus', icon: BookA },
  { to: '/glossary', label: 'Glosarium', icon: Languages },
  { to: '/hafalan', label: 'Hafalan', icon: Layers },
  { to: '/progress', label: 'Progres', icon: BarChart3 },
];

export function Layout() {
  const { showHarakat, toggleHarakat, theme, toggleTheme, hasManualTheme } =
    useSettingsStore();
  const overallPercent = useProgressStore((s) => s.getOverallCompletionPercent());

  // Audio belongs to the open page. This is a cleanup on purpose: cleanups run before the
  // next page's own effects, so they cannot cut off audio that page starts.
  const { pathname } = useLocation();
  useEffect(() => stopSpeaking, [pathname]);

  // The header's height differs between phone and desktop. Pages with their own sticky bar
  // or in-page jumps (the dictionary) read it from this variable.
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // Sync theme class on <html> and react to prefers-color-scheme when user has not overridden
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (hasManualTheme) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      useSettingsStore.setState({ theme: e.matches ? 'dark' : 'light' });
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [hasManualTheme]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-[4px] px-2.5 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#f1be32] text-[#0a0a23]'
        : 'text-[#1b1b32] hover:bg-[#e5e6e8] dark:text-[#d0d0d5] dark:hover:bg-[#2a2a40]'
    }`;

  const navLinks = NAV.map(({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} className={navLinkClass}>
      <Icon className="h-4 w-4 max-sm:hidden" aria-hidden="true" />
      {label}
    </NavLink>
  ));

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1b1b32] dark:bg-[#0a0a23] dark:text-[#d0d0d5]">
      <header
        ref={headerRef}
        className="sticky top-0 z-30 border-b border-[#d0d0d5] bg-white/95 backdrop-blur dark:border-[#3b3b4f] dark:bg-[#0a0a23]/95"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              aria-label="Beranda freearabcamp"
              className="flex items-center gap-2 font-bold tracking-tight text-[#0a0a23] dark:text-white"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] bg-[#f1be32] text-[#0a0a23]">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg">freearabcamp</span>
            </Link>

            <nav aria-label="Navigasi utama" className="hidden items-center gap-1 xl:flex">
              {navLinks}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Global progress indicator on desktop */}
            <div className="hidden w-36 xl:block">
              <ProgressBar
                value={overallPercent}
                label="Progres global"
                showPercentage
                thin
              />
            </div>

            {/* Toggle Harakat */}
            <button
              type="button"
              onClick={toggleHarakat}
              aria-pressed={showHarakat}
              aria-label={
                showHarakat ? 'Sembunyikan harakat pada teks Arab' : 'Tampilkan harakat pada teks Arab'
              }
              className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                showHarakat
                  ? 'border-[#f1be32] bg-[#f1be32]/15 text-[#0a0a23] dark:text-[#f1be32]'
                  : 'border-[#d0d0d5] text-[#4a4a60] hover:bg-[#f5f6f7] dark:border-[#3b3b4f] dark:text-[#d0d0d5] dark:hover:bg-[#2a2a40]'
              }`}
            >
              <span aria-hidden="true" className="font-arabic text-base leading-none">
                ـَ
              </span>
              <span>Harakat: {showHarakat ? 'ON' : 'OFF'}</span>
            </button>

            {/* Toggle Dark/Light mode */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#d0d0d5] text-[#1b1b32] transition-colors hover:bg-[#f5f6f7] dark:border-[#3b3b4f] dark:text-[#d0d0d5] dark:hover:bg-[#2a2a40]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#f1be32]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation bar */}
        <nav
          aria-label="Navigasi mobile"
          className="flex flex-wrap items-center justify-around border-t border-[#d0d0d5] px-2 py-1.5 dark:border-[#3b3b4f] xl:hidden"
        >
          {navLinks}
        </nav>

        {/* Thin global progress bar */}
        <ProgressBar value={overallPercent} label="Progres kurikulum keseluruhan" thin />
      </header>

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

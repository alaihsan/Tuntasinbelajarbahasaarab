import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'dark' | 'light';

interface SettingsState {
  showHarakat: boolean;
  theme: ThemeMode;
  hasManualTheme: boolean;
  toggleHarakat: () => void;
  setShowHarakat: (show: boolean) => void;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      showHarakat: true,
      theme: getSystemTheme(),
      hasManualTheme: false,
      toggleHarakat: () => set((state) => ({ showHarakat: !state.showHarakat })),
      setShowHarakat: (show) => set({ showHarakat: show }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
          hasManualTheme: true,
        })),
      setTheme: (theme) => set({ theme, hasManualTheme: true }),
    }),
    {
      name: 'arabcodecamp-settings-v1',
    }
  )
);

import { create } from 'zustand';

interface ThemeState {
  darkMode: boolean;
  soundEnabled: boolean;
  toggleDarkMode: () => void;
  toggleSound: () => void;
  initTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  darkMode: false,
  soundEnabled: true,
  initTheme: () => {
    const saved = localStorage.getItem('lexiquest-dark-mode') === 'true';
    const soundSaved = localStorage.getItem('lexiquest-sound') !== 'false';
    if (saved) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ darkMode: saved, soundEnabled: soundSaved });
  },
  toggleDarkMode: () => {
    const next = !get().darkMode;
    localStorage.setItem('lexiquest-dark-mode', String(next));
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ darkMode: next });
  },
  toggleSound: () => {
    const next = !get().soundEnabled;
    localStorage.setItem('lexiquest-sound', String(next));
    set({ soundEnabled: next });
  },
}));

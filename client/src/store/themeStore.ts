import { create } from 'zustand';

interface ThemeState {
  soundEnabled: boolean;
  toggleSound: () => void;
  initTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  soundEnabled: true,
  initTheme: () => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('lexiquest-dark-mode');
    set({ soundEnabled: localStorage.getItem('lexiquest-sound') !== 'false' });
  },
  toggleSound: () => {
    const next = !get().soundEnabled;
    localStorage.setItem('lexiquest-sound', String(next));
    set({ soundEnabled: next });
  },
}));

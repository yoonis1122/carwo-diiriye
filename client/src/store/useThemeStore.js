import { create } from 'zustand';

// Helper function to update class on <html> (document.documentElement) and <body>
const applyDOMTheme = (theme) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const body = document.body;

  if (theme === 'dark') {
    root.classList.add('dark');
    if (body) body.classList.add('dark');
  } else {
    root.classList.remove('dark');
    if (body) body.classList.remove('dark');
  }
};

// Get stored theme or fallback to light
const getInitialTheme = () => {
  if (typeof window === 'undefined') return 'light';
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || saved === 'light') {
    return saved;
  }
  return 'light';
};

const initialTheme = getInitialTheme();

if (typeof document !== 'undefined') {
  applyDOMTheme(initialTheme);
}

const useThemeStore = create((set) => ({
  theme: initialTheme,

  toggleTheme: () => {
    set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', nextTheme);
      applyDOMTheme(nextTheme);
      return { theme: nextTheme };
    });
  },

  setTheme: (newTheme) => {
    localStorage.setItem('theme', newTheme);
    applyDOMTheme(newTheme);
    set({ theme: newTheme });
  }
}));

export default useThemeStore;

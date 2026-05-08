import { useState, useEffect } from 'react';

export function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('pocketwise_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      document.body.style.setProperty('--toast-bg', '#1e293b');
      document.body.style.setProperty('--toast-color', '#f1f5f9');
    } else {
      root.classList.remove('dark');
      document.body.style.setProperty('--toast-bg', '#ffffff');
      document.body.style.setProperty('--toast-color', '#1e293b');
    }
    localStorage.setItem('pocketwise_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  return { isDark, toggleTheme };
}

import { createContext, useEffect, useMemo, useState } from 'react';

export const ThemeContext = createContext();

const COLOR_THEMES = [
  { id: 'red',    label: 'Red',    color: '#e63946' },
  { id: 'blue',   label: 'Blue',   color: '#3b82f6' },
  { id: 'green',  label: 'Green',  color: '#10b981' },
  { id: 'purple', label: 'Purple', color: '#8b5cf6' },
  { id: 'orange', label: 'Orange', color: '#f97316' },
];

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState('dark');
  const [colorTheme, setColorTheme] = useState('red');

  useEffect(() => {
    const storedMode  = window.localStorage.getItem('theme') || 'dark';
    const storedColor = window.localStorage.getItem('colorTheme') || 'red';
    setMode(storedMode);
    setColorTheme(storedColor);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-theme', colorTheme);
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('theme', mode);
    window.localStorage.setItem('colorTheme', colorTheme);
  }, [mode, colorTheme]);

  const value = useMemo(
    () => ({
      theme: mode,
      colorTheme,
      colorThemes: COLOR_THEMES,
      toggleTheme: () => setMode((prev) => (prev === 'dark' ? 'light' : 'dark')),
      setColorTheme,
    }),
    [mode, colorTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

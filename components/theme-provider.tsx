"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import classNames from "classnames";

const THEMES = [
  { id: "light", label: "Daylight", className: "theme-light" },
  { id: "dark", label: "Night", className: "theme-dark" },
  { id: "high-contrast", label: "Focus", className: "theme-high-contrast" }
] as const;

interface ThemeContextValue {
  theme: (typeof THEMES)[number];
  setTheme: (id: string) => void;
  themes: typeof THEMES;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = "aba-analytics-theme";

function getInitialTheme() {
  if (typeof window === "undefined") {
    return THEMES[0];
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  const theme = THEMES.find((t) => t.id === stored);
  if (theme) return theme;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? THEMES[1] : THEMES[0];
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<(typeof THEMES)[number]>(() => getInitialTheme());

  useEffect(() => {
    const root = document.documentElement;
    THEMES.forEach((item) => root.classList.remove(item.className));
    root.classList.add(theme.className);
    if (theme.id === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    window.localStorage.setItem(STORAGE_KEY, theme.id);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      setTheme: (id: string) => {
        const selected = THEMES.find((item) => item.id === id) ?? THEMES[0];
        setThemeState(selected);
      },
      themes: THEMES
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

export function ThemeSwitcher() {
  const { theme, themes, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-2 rounded-full bg-slate-100/70 p-1 text-xs font-medium shadow-inner ring-1 ring-inset ring-primary-200 dark:bg-slate-900/60 dark:text-slate-200 dark:ring-primary-800">
      {themes.map((option) => (
        <button
          key={option.id}
          onClick={() => setTheme(option.id)}
          className={classNames(
            "rounded-full px-3 py-1 transition-all",
            option.id === theme.id
              ? "bg-primary-500 text-white shadow"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

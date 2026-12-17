import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  BG_COLORS,
  BG_COLOR_STORAGE_KEY,
  DEFAULT_BG_COLOR,
  DEFAULT_SHOW_NAV_LINKS,
  DEFAULT_THEME,
  LOADER_VARIANT,
  LOADER_VARIANT_STORAGE_KEY,
  NAV_LINKS_STORAGE_KEY,
  SKY_THEMES,
  THEME_STORAGE_KEY,
} from '../config';

const ThemeContext = createContext(null);

function resolveInitialLoaderVariant() {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('loader');
    if (param === 'arch' || param === 'ring') {
      return param;
    }
  }
  try {
    const saved = localStorage.getItem(LOADER_VARIANT_STORAGE_KEY);
    if (saved === 'arch' || saved === 'ring') {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return LOADER_VARIANT;
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'blue' || saved === 'warm') {
        return saved;
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
    return DEFAULT_THEME;
  });

  const [bgColor, setBgColor] = useState(() => {
    try {
      const saved = localStorage.getItem(BG_COLOR_STORAGE_KEY);
      if (BG_COLORS.some((option) => option.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_BG_COLOR;
  });

  const [showNavLinks, setShowNavLinks] = useState(() => {
    try {
      const saved = localStorage.getItem(NAV_LINKS_STORAGE_KEY);
      if (saved === 'true' || saved === 'false') {
        return saved === 'true';
      }
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_SHOW_NAV_LINKS;
  });

  const [loaderVariant, setLoaderVariant] = useState(resolveInitialLoaderVariant);
  const [replayCount, setReplayCount] = useState(0);
  const pendingReplayRef = useRef(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  useEffect(() => {
    if (bgColor && bgColor !== 'default') {
      document.documentElement.setAttribute('data-bg', bgColor);
    } else {
      document.documentElement.removeAttribute('data-bg');
    }
    try {
      localStorage.setItem(BG_COLOR_STORAGE_KEY, bgColor);
    } catch {
      // Ignore storage access errors
    }
  }, [bgColor]);

  useEffect(() => {
    try {
      localStorage.setItem(NAV_LINKS_STORAGE_KEY, String(showNavLinks));
    } catch {
      // Ignore storage access errors
    }
  }, [showNavLinks]);

  useEffect(() => {
    try {
      localStorage.setItem(LOADER_VARIANT_STORAGE_KEY, loaderVariant);
    } catch {
      // Ignore storage access errors
    }
  }, [loaderVariant]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'blue' ? 'warm' : 'blue'));
  }, []);

  const toggleNavLinks = useCallback(() => {
    setShowNavLinks((prev) => !prev);
  }, []);

  const cycleBgColor = useCallback(() => {
    setBgColor((prev) => {
      const currentIndex = BG_COLORS.findIndex((option) => option.id === prev);
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % BG_COLORS.length : 1;
      return BG_COLORS[nextIndex].id;
    });
  }, []);

  const playLoaderVariant = useCallback((nextVariant) => {
    if (nextVariant === 'arch' || nextVariant === 'ring') {
      setLoaderVariant(nextVariant);
    }
    pendingReplayRef.current = true;
    setReplayCount((c) => c + 1);
  }, []);

  const consumePendingReplay = useCallback(() => {
    return pendingReplayRef.current;
  }, []);

  const clearPendingReplay = useCallback(() => {
    pendingReplayRef.current = false;
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        bgColor,
        setBgColor,
        cycleBgColor,
        showNavLinks,
        setShowNavLinks,
        toggleNavLinks,
        skyTheme: SKY_THEMES[theme] || SKY_THEMES.blue,
        loaderVariant,
        replayCount,
        playLoaderVariant,
        consumePendingReplay,
        clearPendingReplay,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

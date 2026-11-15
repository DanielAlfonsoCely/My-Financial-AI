import { useSQLiteContext } from 'expo-sqlite';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';

import { getSetting } from '../db/repo';
import { onDataChanged } from '../lib/events';
import {
  type Accent,
  categoryTone,
  type CategoryTone,
  type AccentName,
  accents,
  darkColors,
  DEFAULT_ACCENT,
  isAccentName,
  isThemeName,
  lightColors,
  type Palette,
  type Scheme,
  type ThemeName,
} from '../theme';

export const ACCENT_SETTING = 'accent';
export const THEME_SETTING = 'theme';
export const DEFAULT_THEME: ThemeName = 'system';

export interface Theme extends Accent {
  colors: Palette;
  /** What is painted now. */
  scheme: Scheme;
  /** What the user chose (Sistema / Claro / Oscuro). */
  theme: ThemeName;
  /** The app color chosen (lila / azul). */
  name: AccentName;
  /** How a category/account color is painted now: the fill plus the text colors that go on it. */
  tone: (color: string) => CategoryTone;
}

const lightTone = (color: string) => categoryTone(color, 'light');
const darkTone = (color: string) => categoryTone(color, 'dark');

function buildTheme(theme: ThemeName, system: Scheme, name: AccentName): Theme {
  const scheme = theme === 'system' ? system : theme;
  const dark = scheme === 'dark';
  return { colors: dark ? darkColors : lightColors, scheme, theme, name, tone: dark ? darkTone : lightTone, ...accents[scheme][name] };
}

const ThemeContext = createContext<Theme | null>(null);

function useSystemScheme(): Scheme {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}

/**
 * Keeps the theme (setting `theme`: system / light / dark) and the app color (setting `accent`: lila / azul),
 * and repaints the whole app when either changes or when the phone switches between light and dark.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const system = useSystemScheme();
  const [theme, setTheme] = useState<ThemeName>(DEFAULT_THEME);
  const [name, setName] = useState<AccentName>(DEFAULT_ACCENT);

  useEffect(() => {
    let alive = true;
    const load = () =>
      Promise.all([getSetting(db, THEME_SETTING), getSetting(db, ACCENT_SETTING)])
        .then(([t, a]) => {
          if (!alive) return;
          setTheme(isThemeName(t) ? t : DEFAULT_THEME);
          setName(isAccentName(a) ? a : DEFAULT_ACCENT);
        })
        .catch(() => {});
    load();
    const off = onDataChanged(load);
    return () => {
      alive = false;
      off();
    };
  }, [db]);

  return <ThemeContext.Provider value={buildTheme(theme, system, name)}>{children}</ThemeContext.Provider>;
}

/**
 * The current theme. Outside the provider (the lock screen, which opens before the database) it follows the
 * phone's light/dark setting with the default app color.
 */
export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  const system = useSystemScheme();
  return theme ?? buildTheme(DEFAULT_THEME, system, DEFAULT_ACCENT);
}

/** Kept for the components that only need the app color. */
export const useAccent = useTheme;

/**
 * Styles that depend on the theme: `const useStyles = makeStyles((colors) => ({ ... }))` at module level, then
 * `const styles = useStyles()` inside the component. Built once per palette.
 */
type Styles = Parameters<typeof StyleSheet.create>[0];

export function makeStyles<S extends Styles>(build: (colors: Palette) => S & Styles): () => Readonly<S> {
  const cache = new Map<Palette, Readonly<S>>();
  return function useStyles() {
    const { colors } = useTheme();
    let styles = cache.get(colors);
    if (!styles) {
      styles = StyleSheet.create(build(colors));
      cache.set(colors, styles);
    }
    return styles;
  };
}

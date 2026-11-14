// Visual tokens: the app's own identity (docs/plan.md A1). Colors come from the theme (light or dark) and the
// app color (lila or azul): components read them with useTheme() and build styles with makeStyles()
// (src/components/ThemeProvider.tsx). Never put a color from here in a module-level StyleSheet.

export interface Palette {
  background: string;
  surface: string;
  /** Main text. White-ish in dark mode: never use it on top of a pastel (use `ink`). */
  text: string;
  textMuted: string;
  /** Only for disabled or decorative things, never for text that has to be read. */
  textFaint: string;
  border: string;
  chip: string;
  handle: string;
  expense: string;
  expenseSoft: string;
  income: string;
  incomeSoft: string;
  danger: string;
  backdrop: string;
  /** "Tinta": text and icons on top of the pastel app color or a category pastel. Same in both themes. */
  ink: string;
  /** What sits on top of `text` used as a background (a dark pill in light mode, a light one in dark mode). */
  onText: string;
}

const INK = '#1D1B26';

export const lightColors: Palette = {
  background: '#F7F6FA',
  surface: '#FFFFFF',
  text: INK,
  textMuted: '#625E73',
  textFaint: '#A29EB3',
  border: '#E6E3EE',
  chip: '#EDEBF3',
  handle: '#D9D5E4',
  expense: '#C2395A',
  expenseSoft: '#FAD3D7',
  income: '#1F7F68',
  incomeSoft: '#D3EFE2',
  danger: '#C2395A',
  backdrop: 'rgba(29,27,38,0.32)',
  ink: INK,
  onText: '#FFFFFF',
};

export const darkColors: Palette = {
  background: '#131218',
  surface: '#1D1B24',
  text: '#EEECF4',
  textMuted: '#A9A5B9',
  textFaint: '#6A6679',
  border: '#2D2A37',
  chip: '#282532',
  handle: '#3A3646',
  expense: '#F0819A',
  expenseSoft: '#4A2432',
  income: '#5DCBA8',
  incomeSoft: '#1C3A31',
  danger: '#F0819A',
  backdrop: 'rgba(0,0,0,0.6)',
  ink: INK,
  onText: '#131218',
};

export type ThemeName = 'system' | 'light' | 'dark';
export type Scheme = 'light' | 'dark';

export function isThemeName(value: unknown): value is ThemeName {
  return value === 'system' || value === 'light' || value === 'dark';
}

export type AccentName = 'lila' | 'azul';

export interface Accent {
  /** Buttons, the mic, what is selected. Always with `ink` text on top. Same pastel in both themes. */
  accent: string;
  /** Soft backgrounds (chips, tags). */
  accentSoft: string;
  /** Text or small marks in the app color (links, dots, tag text). */
  accentDeep: string;
}

export const accents: Record<Scheme, Record<AccentName, Accent>> = {
  light: {
    lila: { accent: '#CFC0F8', accentSoft: '#EEE8FD', accentDeep: '#5A43B5' },
    azul: { accent: '#B8D3FA', accentSoft: '#E5EFFE', accentDeep: '#2B5BAA' },
  },
  dark: {
    lila: { accent: '#CFC0F8', accentSoft: '#2F2950', accentDeep: '#CBBDFB' },
    azul: { accent: '#B8D3FA', accentSoft: '#1F2F4A', accentDeep: '#AECBF8' },
  },
};

export const DEFAULT_ACCENT: AccentName = 'lila';

export function isAccentName(value: unknown): value is AccentName {
  return value === 'lila' || value === 'azul';
}

// Pastel colors used for category bars and emoji bubbles.
// The first 10 are referenced by index in seed.ts: only append, never reorder.
export const categoryPalette = [
  '#E4EFC7',
  '#F8D8C6',
  '#E5E0F7',
  '#FAD3D7',
  '#CFE6F6',
  '#FBEABD',
  '#D3EFE2',
  '#EFDFD1',
  '#DEE5EC',
  '#F6D8EB',
  '#DDF3A9',
  '#C9EEF6',
  '#FFE1B0',
  '#C9D4F4',
  '#F7C9C9',
  '#E7D3F4',
] as const;

/** Figtree for the interface; Bricolage Grotesque ("extrabold") for big figures and titles. */
export const fonts = {
  regular: 'Figtree_400Regular',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  extrabold: 'BricolageGrotesque_700Bold',
} as const;

export const radius = {
  sm: 14,
  md: 18,
  lg: 24,
  pill: 999,
} as const;

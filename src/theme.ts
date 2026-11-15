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
  /** Secondary text on top of a pastel (a percentage under an amount). */
  inkMuted: string;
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
  inkMuted: 'rgba(29,27,38,0.62)',
  onText: '#FFFFFF',
};

// Dark theme, following the usual dark-mode practice (Material's dark theme, Apple's HIG):
// - Background a very dark gray with a hint of the app's violet, never pure black.
// - Text never pure white: high emphasis ≈ 87 % white, medium ≈ 60 %, faint ≈ 38 %, so letters don't glare
//   or "bleed" (halation), while keeping WCAG AA contrast on the background and the cards.
// - Expense and income less saturated and a bit lighter than in light mode, so they don't vibrate on dark.
// - Category pastels and the app color dimmed a little (dimForDark) so big bars don't glow; text on them is `ink`.
const DARK_BACKGROUND = '#131218';

export const darkColors: Palette = {
  background: DARK_BACKGROUND,
  surface: '#1C1A22',
  text: '#E1DEE8',
  textMuted: '#9F9BAE',
  textFaint: '#67637A',
  border: '#2B2834',
  chip: '#26232E',
  handle: '#3A3646',
  expense: '#E08C9E',
  expenseSoft: '#3F2430',
  income: '#6BBFA2',
  incomeSoft: '#1B342D',
  danger: '#E08C9E',
  backdrop: 'rgba(0,0,0,0.6)',
  ink: INK,
  inkMuted: 'rgba(29,27,38,0.62)',
  onText: DARK_BACKGROUND,
};

function mixHex(color: string, toward: string, amount: number): string {
  const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const a = parse(color);
  const b = parse(toward);
  if (color.length !== 7 || a.some(Number.isNaN)) return color;
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/** How much a pastel moves toward the dark background in dark mode: still a pastel, but it doesn't glow. */
const DARK_DIM = 0.16;
const dimmed = new Map<string, string>();

/** A category or app pastel as painted in dark mode (same hue, a bit less light). Unknown formats pass through. */
export function dimForDark(color: string): string {
  let out = dimmed.get(color);
  if (out === undefined) {
    out = mixHex(color, DARK_BACKGROUND, DARK_DIM);
    dimmed.set(color, out);
  }
  return out;
}

export type ThemeName = 'system' | 'light' | 'dark';
export type Scheme = 'light' | 'dark';

export function isThemeName(value: unknown): value is ThemeName {
  return value === 'system' || value === 'light' || value === 'dark';
}

export type AccentName = 'lila' | 'azul';

export interface Accent {
  /** Buttons, the mic, what is selected. Always with `ink` text on top. Dimmed a little in dark mode. */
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
    lila: { accent: dimForDark('#CFC0F8'), accentSoft: '#2C2747', accentDeep: '#BDB1E6' },
    azul: { accent: dimForDark('#B8D3FA'), accentSoft: '#1E2C43', accentDeep: '#A6BFE6' },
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

// Visual tokens: the app's own identity (docs/plan.md A1). Colors come from the theme (light or dark) and the
// app color (lila or azul): components read them with useTheme() and build styles with makeStyles()
// (src/components/ThemeProvider.tsx). Never put a color from here in a module-level StyleSheet.

export interface Palette {
  /** The screen (Material 0 dp, Apple "base"). */
  background: string;
  /** Bottom sheets: a step above the screen in dark mode (Apple "elevated"); same as the screen in light. */
  sheet: string;
  /** Cards and rows (Material 1 dp). */
  surface: string;
  /** Things floating above everything: menus, toasts (Material 8 dp). */
  elevated: string;
  /** Main text (Material "high emphasis"). Light in dark mode: never use it on top of a pastel. */
  text: string;
  /** Secondary text (Material "medium emphasis"). */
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
  /** "Tinta": text and icons on top of the pastel app color. Same in both themes. */
  ink: string;
  /** Secondary text on top of the app color. */
  inkMuted: string;
  /** What sits on top of `text` used as a background (a dark pill in light mode, a light one in dark mode). */
  onText: string;
}

const INK = '#1D1B26';

export const lightColors: Palette = {
  background: '#F7F6FA',
  sheet: '#F7F6FA',
  surface: '#FFFFFF',
  elevated: '#FFFFFF',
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

// Dark theme, built from the official guidance (Material Design "Dark theme", Material 3 color roles, Apple HIG
// "Dark Mode"); docs/estado.md has the summary and the sources.
// - Background: dark gray with a hint of the app's violet, not black (Material recommends #121212; white text on
//   it must reach 15.8:1). Higher layers are lighter, not only shadowed: sheet +3 % white, cards +5 % (1 dp),
//   menus and toasts +12 % (8 dp). Apple: sheets and popovers use the brighter "elevated" background.
// - Text is never pure white: 87 % white for main text, 60 % for secondary, 38 % for disabled (Material).
// - Expense and income: the light colors lightened with a 40 % white overlay, the way Material derives its dark
//   error color (#B00020 -> #CF6679). Desaturated, so they don't vibrate on dark.
// - App color: the pastel itself (Material 3 primary is tone 80 in dark) with dark ink on it, on small things only.
// - Categories: big light areas glare ("don't use bright colors for large surfaces"). In dark mode each category is
//   a deep container of its own hue with its pastel as the text color, like Material 3 containers (tone ~30 fill,
//   tone ~90 text). See categoryTone().
const DARK_BACKGROUND = '#131218';

export const darkColors: Palette = {
  background: DARK_BACKGROUND,
  sheet: '#1A191F',
  surface: '#1F1D25',
  elevated: '#2E2C35',
  text: '#E1DEE8',
  textMuted: '#A19DAD',
  textFaint: '#6C6977',
  border: 'rgba(255,255,255,0.12)',
  chip: 'rgba(255,255,255,0.08)',
  handle: 'rgba(255,255,255,0.24)',
  expense: '#DA889C',
  expenseSoft: '#3F2430',
  income: '#79B2A4',
  incomeSoft: '#1B342D',
  danger: '#DA889C',
  backdrop: 'rgba(0,0,0,0.6)',
  ink: INK,
  inkMuted: 'rgba(29,27,38,0.62)',
  onText: DARK_BACKGROUND,
};

/** How a category (or account) color is painted: the fill, and the text on it. */
export interface CategoryTone {
  fill: string;
  on: string;
  onMuted: string;
}

function hexToHsl(hex: string): [number, number, number] | null {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const darkTones = new Map<string, CategoryTone>();

/**
 * A category pastel as painted in each theme. Light: the pastel with ink on top. Dark: a deep, calm fill of the
 * same hue with the pastel as text, so the bars don't light up the screen. Unknown formats keep the light look.
 */
export function categoryTone(color: string, scheme: Scheme): CategoryTone {
  const light = { fill: color, on: INK, onMuted: lightColors.inkMuted };
  if (scheme === 'light') return light;
  let tone = darkTones.get(color);
  if (!tone) {
    const hsl = hexToHsl(color);
    if (!hsl) return light;
    const [h, s] = hsl;
    tone = {
      fill: hslToHex(h, clamp(s * 0.42, 0.12, 0.32), 0.25),
      on: hslToHex(h, clamp(s, 0.25, 0.75), 0.86),
      onMuted: hslToHex(h, clamp(s * 0.5, 0.12, 0.4), 0.72),
    };
    darkTones.set(color, tone);
  }
  return tone;
}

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
    // Material 3 in dark: primary = tone 80 for fills and text, container = tone 25-30 for soft backgrounds.
    lila: { accent: '#CFC0F8', accentSoft: '#2C2747', accentDeep: '#CFC0F8' },
    azul: { accent: '#B8D3FA', accentSoft: '#1E2C43', accentDeep: '#B8D3FA' },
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

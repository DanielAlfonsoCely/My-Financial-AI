// Visual tokens: the app's own identity (docs/plan.md A1). Neutrals are static; the app color ("accent")
// is chosen by the user and read with useAccent() (src/components/AccentProvider.tsx).

export const colors = {
  background: '#F7F6FA',
  surface: '#FFFFFF',
  /** "Tinta": text, and text/icons on top of the pastel app color. */
  text: '#1D1B26',
  textMuted: '#625E73',
  /** Only for disabled or decorative things, never for text that has to be read. */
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
} as const;

export type AccentName = 'lila' | 'azul';

export interface Accent {
  /** Buttons, the mic, what is selected. Always with Tinta text on top. */
  accent: string;
  /** Soft backgrounds (chips, tags). */
  accentSoft: string;
  /** Text or small marks in the app color (links, dots, tag text). */
  accentDeep: string;
}

export const accents: Record<AccentName, Accent> = {
  lila: { accent: '#CFC0F8', accentSoft: '#EEE8FD', accentDeep: '#5A43B5' },
  azul: { accent: '#B8D3FA', accentSoft: '#E5EFFE', accentDeep: '#2B5BAA' },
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

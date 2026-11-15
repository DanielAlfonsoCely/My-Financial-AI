import { accents, categoryPalette, categoryTone, darkColors, lightColors } from '../../theme';

/** WCAG relative luminance and contrast ratio, for solid #RRGGBB colors. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const darkLayers = [darkColors.background, darkColors.sheet, darkColors.surface, darkColors.elevated];

describe('dark theme (Material dark theme, Material 3 roles, Apple HIG)', () => {
  it('uses a background dark enough for white text (≥ 15.8:1) and never pure black or white', () => {
    expect(contrast('#FFFFFF', darkColors.background)).toBeGreaterThanOrEqual(15.8);
    expect(darkColors.background).not.toBe('#000000');
    expect(darkColors.text).not.toBe('#FFFFFF');
  });

  it('gets lighter as layers go up', () => {
    const lum = darkLayers.map(luminance);
    for (let i = 1; i < lum.length; i++) expect(lum[i]).toBeGreaterThan(lum[i - 1]);
  });

  it('keeps text readable on every layer', () => {
    for (const bg of darkLayers) {
      expect(contrast(darkColors.text, bg)).toBeGreaterThanOrEqual(7);
      expect(contrast(darkColors.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(darkColors.expense, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(darkColors.income, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(accents.dark.lila.accentDeep, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(accents.dark.azul.accentDeep, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('paints categories as deep fills with readable pastel text', () => {
    for (const color of categoryPalette) {
      const t = categoryTone(color, 'dark');
      expect(luminance(t.fill)).toBeLessThan(0.08);
      expect(contrast(t.on, t.fill)).toBeGreaterThanOrEqual(7);
      expect(contrast(t.onMuted, t.fill)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps ink readable on the app color', () => {
    for (const name of ['lila', 'azul'] as const) {
      expect(contrast(darkColors.ink, accents.dark[name].accent)).toBeGreaterThanOrEqual(7);
    }
  });

  it('leaves unknown formats with the light look', () => {
    expect(categoryTone('rgba(0,0,0,0.5)', 'dark').fill).toBe('rgba(0,0,0,0.5)');
  });
});

describe('light theme', () => {
  it('paints categories as the pastel with ink on top', () => {
    for (const color of categoryPalette) {
      const t = categoryTone(color, 'light');
      expect(t.fill).toBe(color);
      expect(contrast(t.on, color)).toBeGreaterThanOrEqual(7);
    }
    expect(lightColors.ink).toBe(categoryTone(categoryPalette[0], 'light').on);
  });
});

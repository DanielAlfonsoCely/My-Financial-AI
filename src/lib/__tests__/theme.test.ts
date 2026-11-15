import { accents, categoryPalette, darkColors, dimForDark, lightColors } from '../../theme';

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

describe('dark theme', () => {
  it('dims a pastel without changing unknown formats', () => {
    expect(dimForDark('#E4EFC7')).not.toBe('#E4EFC7');
    expect(luminance(dimForDark('#E4EFC7'))).toBeLessThan(luminance('#E4EFC7'));
    expect(dimForDark('rgba(0,0,0,0.5)')).toBe('rgba(0,0,0,0.5)');
  });

  it('keeps text off pure white and still readable', () => {
    expect(darkColors.text).not.toBe('#FFFFFF');
    for (const bg of [darkColors.background, darkColors.surface]) {
      expect(contrast(darkColors.text, bg)).toBeGreaterThanOrEqual(7);
      expect(contrast(darkColors.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(darkColors.expense, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(darkColors.income, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('keeps ink readable on every dimmed pastel and app color', () => {
    const fills = [...categoryPalette.map(dimForDark), accents.dark.lila.accent, accents.dark.azul.accent];
    for (const fill of fills) expect(contrast(darkColors.ink, fill)).toBeGreaterThanOrEqual(7);
  });

  it('keeps ink readable on the light pastels too', () => {
    for (const fill of categoryPalette) expect(contrast(lightColors.ink, fill)).toBeGreaterThanOrEqual(7);
  });
});

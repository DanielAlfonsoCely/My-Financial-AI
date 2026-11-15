// Text helpers shared by search, tags and the local categorizer.

const ACCENTS: Record<string, string> = {
  á: 'a', à: 'a', ä: 'a', â: 'a', é: 'e', è: 'e', ë: 'e', ê: 'e', í: 'i', ì: 'i', ï: 'i', î: 'i',
  ó: 'o', ò: 'o', ö: 'o', ô: 'o', ú: 'u', ù: 'u', ü: 'u', û: 'u', ç: 'c',
};

/**
 * "Café  McDonald's!" -> "cafe mcdonalds" (lowercase, no accents, no punctuation). Keeps ñ.
 * Uses a small map instead of String.normalize so it does not depend on the engine's Intl support.
 */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[áàäâéèëêíìïîóòöôúùüûç]/g, (c) => ACCENTS[c] ?? c)
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9ñ]+/g, ' ')
    .trim();
}

const STOPWORDS = new Set([
  'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'unos', 'unas', 'en', 'y', 'a', 'al', 'con', 'por',
  'para', 'mi', 'mis', 'me', 'se', 'que', 'lo', 'le', 'su', 'sus', 'es', 'o', 'pesos', 'peso', 'mil',
  'gaste', 'pague', 'compre', 'hoy', 'ayer', 'mas', 'tambien',
]);

/**
 * Meaningful words of a phrase, plus each pair of neighbors glued together so that
 * "mc donalds" and "mcdonalds" produce a common keyword.
 */
export function keywords(text: string): string[] {
  const words = normalize(text)
    .split(' ')
    .filter((w) => w.length > 1 && !STOPWORDS.has(w) && !/^\d+$/.test(w));
  const glued = words.slice(0, -1).map((w, i) => w + words[i + 1]);
  return [...new Set([...words, ...glued])];
}

/** True if every word of `query` appears somewhere in `haystack` (accent-insensitive). */
export function matchesAllWords(haystack: string, query: string): boolean {
  const target = normalize(haystack);
  return normalize(query)
    .split(' ')
    .filter(Boolean)
    .every((word) => target.includes(word));
}

export function capitalizeFirst(text: string): string {
  const trimmed = text.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

// ---------- Emoji ----------

const PICTOGRAPHIC: RegExp | null = (() => {
  try {
    return new RegExp('\p{Extended_Pictographic}', 'u');
  } catch {
    return null;
  }
})();

function isPictographic(code: number): boolean {
  if (PICTOGRAPHIC) return PICTOGRAPHIC.test(String.fromCodePoint(code));
  // Engines without Unicode property escapes: the blocks where emoji live.
  return code >= 0x1f000 || (code >= 0x2190 && code <= 0x2bff) || code === 0x00a9 || code === 0x00ae || code === 0x2122 || code === 0x3030 || code === 0x303d || code === 0x3297 || code === 0x3299;
}

const isRegional = (code: number) => code >= 0x1f1e6 && code <= 0x1f1ff;
/** Code points that stick to the one before: joiner, variation selector, skin tone, keycap, tag. */
const isJoining = (code: number) =>
  code === 0x200d || code === 0xfe0f || code === 0x20e3 || (code >= 0x1f3fb && code <= 0x1f3ff) || (code >= 0xe0020 && code <= 0xe007f);

/** Splits text into what the eye sees as one character, good enough for emoji (ZWJ families, flags, skin tones). */
function emojiClusters(text: string): string[] {
  const clusters: { text: string; codes: number[] }[] = [];
  let joinNext = false;
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    const last = clusters[clusters.length - 1];
    const pairsFlag = last && isRegional(code) && last.codes.length === 1 && isRegional(last.codes[0]);
    if (last && (joinNext || isJoining(code) || pairsFlag)) {
      last.text += char;
      last.codes.push(code);
    } else {
      clusters.push({ text: char, codes: [code] });
    }
    joinNext = code === 0x200d;
  }
  return clusters
    .filter((c) => c.codes.some(isPictographic) || (c.codes.length === 2 && c.codes.every(isRegional)) || c.codes.includes(0x20e3))
    .map((c) => c.text);
}

/** The last emoji typed, or '' when the text has none: emoji fields never take letters or numbers. */
export function lastEmoji(text: string): string {
  const clusters = emojiClusters(text);
  return clusters[clusters.length - 1] ?? '';
}

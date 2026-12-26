/**
 * Normalizes Arabic text for fair, accent-insensitive comparison:
 * 1. Strip harakat / diacritics (\u064B-\u0652, plus superscript alif \u0670)
 * 2. Unify alif variants (أ إ آ → ا)
 * 3. Optionally unify ta marbuta (ة → ه) for fuzzy matching
 * 4. Unify alif maqsura (ى → ي)
 * 5. Remove tatweel (ـ)
 * 6. Trim and collapse whitespace
 */
export function normalizeArabic(
  text: string,
  options: { unifyTaMarbuta?: boolean } = {}
): string {
  const { unifyTaMarbuta = true } = options;

  let normalized = text
    // 1. Remove harakat
    .replace(/[\u064B-\u0652\u0670]/g, '')
    // 2. Unify alif variants
    .replace(/[أإآ]/g, 'ا')
    // 4. Unify alif maqsura
    .replace(/ى/g, 'ي')
    // 5. Remove tatweel
    .replace(/ـ/g, '');

  // 3. Optionally unify ta marbuta
  if (unifyTaMarbuta) {
    normalized = normalized.replace(/ة/g, 'ه');
  }

  // 6. Trim + collapse spaces
  return normalized.trim().replace(/\s+/g, ' ');
}

export function compareArabicInput(userInput: string, expected: string): boolean {
  return normalizeArabic(userInput) === normalizeArabic(expected);
}

/**
 * Strict comparison for exercises where harakat changes the meaning
 * (e.g. كَتَبَ active vs كُتِبَ passive). Keeps harakat; only unifies
 * tatweel and whitespace so typing differences do not cause false negatives.
 */
export function compareArabicInputWithHarakat(userInput: string, expected: string): boolean {
  const clean = (s: string) => s.replace(/ـ/g, '').trim().replace(/\s+/g, ' ');
  return clean(userInput) === clean(expected);
}

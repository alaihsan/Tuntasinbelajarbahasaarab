export interface FuzzyMatchResult {
  score: number; // 0..1
  matchedConcepts: string[];
  missingConcepts: string[];
  tokenOverlap: number;
  /** Number of Indonesian words the learner wrote. */
  wordCount: number;
  /** True when the text is long enough to count as a summary. */
  enoughWords: boolean;
}

/** Minimum words for a summary/translation to be considered complete. */
export const MIN_SUMMARY_WORDS = 40;

const STOPWORDS = new Set([
  'yang',
  'dan',
  'di',
  'ke',
  'dari',
  'pada',
  'untuk',
  'dengan',
  'ini',
  'itu',
  'adalah',
  'akan',
  'telah',
  'sudah',
  'bahwa',
  'dalam',
  'oleh',
  'sebagai',
  'secara',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOPWORDS.has(w));
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Strict word match. Short words must match exactly, so 'an' never counts as
 * 'anggaran'. Longer words may differ by one or two letters (typos, affixes).
 */
export function tokenMatches(input: string, target: string): boolean {
  if (input === target) return true;
  const minLen = Math.min(input.length, target.length);
  if (minLen < 4) return false;
  // Affix case: 'transport' inside 'transportasi'. Requires a long shared part.
  if (minLen >= 6 && (input.includes(target) || target.includes(input))) return true;
  const maxDist = Math.max(input.length, target.length) >= 7 ? 2 : 1;
  return levenshtein(input, target) <= maxDist;
}

function conceptMatched(conceptTokens: string[], inputTokens: string[]): boolean {
  return conceptTokens.every((ct) => inputTokens.some((it) => tokenMatches(it, ct)));
}

/**
 * Evaluates a free-text Indonesian summary against reference text and key concepts.
 * This is a keyword aid, not a proof of understanding: the learner must still
 * compare the text with the reference translation.
 */
export function evaluateTranslation(
  userTranslation: string,
  referenceTranslation: string,
  keyConcepts: string[]
): FuzzyMatchResult {
  const cleaned = userTranslation.trim();
  const wordCount = cleaned ? cleaned.split(/\s+/).filter((w) => /[a-z]/i.test(w)).length : 0;
  if (!cleaned) {
    return {
      score: 0,
      matchedConcepts: [],
      missingConcepts: keyConcepts,
      tokenOverlap: 0,
      wordCount: 0,
      enoughWords: false,
    };
  }

  const inputTokens = tokenize(cleaned);
  const refTokens = Array.from(new Set(tokenize(referenceTranslation)));

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const concept of keyConcepts) {
    const conceptTokens = tokenize(concept);
    if (conceptTokens.length > 0 && conceptMatched(conceptTokens, inputTokens)) {
      matchedConcepts.push(concept);
    } else {
      missingConcepts.push(concept);
    }
  }

  const conceptScore =
    keyConcepts.length > 0 ? matchedConcepts.length / keyConcepts.length : 0;

  const matchedRefTokens = refTokens.filter((rt) =>
    inputTokens.some((it) => tokenMatches(it, rt))
  );
  const tokenOverlap =
    refTokens.length > 0 ? matchedRefTokens.length / refTokens.length : 0;

  const score = Math.min(1, conceptScore * 0.7 + tokenOverlap * 0.3);

  return {
    score,
    matchedConcepts,
    missingConcepts,
    tokenOverlap,
    wordCount,
    enoughWords: wordCount >= MIN_SUMMARY_WORDS,
  };
}

export interface FuzzyMatchResult {
  score: number; // 0..1
  matchedConcepts: string[];
  missingConcepts: string[];
  tokenOverlap: number;
}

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

function fuzzyIncludes(inputLower: string, inputTokens: string[], concept: string): boolean {
  const cLower = concept.toLowerCase().trim();
  if (inputLower.includes(cLower)) return true;

  const conceptTokens = cLower.split(/\s+/);
  return conceptTokens.every((ct) =>
    inputTokens.some((it) => {
      if (it.includes(ct) || ct.includes(it)) return true;
      const maxDist = ct.length >= 6 ? 2 : 1;
      return levenshtein(it, ct) <= maxDist;
    })
  );
}

/**
 * Evaluates a free-text Indonesian translation against reference text and key concepts.
 */
export function evaluateTranslation(
  userTranslation: string,
  referenceTranslation: string,
  keyConcepts: string[]
): FuzzyMatchResult {
  const cleaned = userTranslation.trim();
  if (!cleaned) {
    return {
      score: 0,
      matchedConcepts: [],
      missingConcepts: keyConcepts,
      tokenOverlap: 0,
    };
  }

  const inputLower = cleaned.toLowerCase();
  const inputTokens = tokenize(cleaned);
  const refTokens = Array.from(new Set(tokenize(referenceTranslation)));

  const matchedConcepts: string[] = [];
  const missingConcepts: string[] = [];

  for (const concept of keyConcepts) {
    if (fuzzyIncludes(inputLower, inputTokens, concept)) {
      matchedConcepts.push(concept);
    } else {
      missingConcepts.push(concept);
    }
  }

  const conceptScore =
    keyConcepts.length > 0 ? matchedConcepts.length / keyConcepts.length : 0;

  const matchedRefTokens = refTokens.filter((rt) =>
    inputTokens.some((it) => it === rt || levenshtein(it, rt) <= 1)
  );
  const tokenOverlap =
    refTokens.length > 0 ? matchedRefTokens.length / refTokens.length : 0;

  const score = Math.min(1, conceptScore * 0.7 + tokenOverlap * 0.3);

  return {
    score,
    matchedConcepts,
    missingConcepts,
    tokenOverlap,
  };
}

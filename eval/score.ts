/**
 * Scoring for the extraction eval: compares extracted menu items with a hand-written answer key.
 * Pure functions, no I/O, so the scoring itself is unit tested offline.
 */

/** One item in the answer key. `prices` lists every price the menu legitimately shows for it (sizes, variants). */
export interface ExpectedItem {
  name: string;
  prices: number[];
}

/** Counts for one menu. */
export interface Score {
  expected: number;
  extracted: number;
  /** Expected items that were found. */
  found: number;
  /** Extracted items that match some expected item. */
  correct: number;
  /** Found items whose extracted price is one of the accepted prices. */
  priceCorrect: number;
}

/** Lower-case letters and digits only, so "Today's  Soup!" and "todays soup" compare equal. */
const norm = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Two names match when equal after normalising, or when one contains the other ("Brothy Noodles with tofu"). */
export function namesMatch(a: string, b: string): boolean {
  const x = norm(a);
  const y = norm(b);
  return x.length > 0 && y.length > 0 && (x === y || x.includes(y) || y.includes(x));
}

/** Score extracted items against the answer key. */
export function scoreItems(
  expected: ExpectedItem[],
  extracted: { name: string; price: number }[],
): Score {
  let found = 0;
  let priceCorrect = 0;
  for (const want of expected) {
    const hits = extracted.filter((got) => namesMatch(got.name, want.name));
    if (hits.length === 0) continue;
    found++;
    if (hits.some((got) => want.prices.includes(got.price))) priceCorrect++;
  }
  const correct = extracted.filter((got) =>
    expected.some((want) => namesMatch(got.name, want.name)),
  ).length;
  return { expected: expected.length, extracted: extracted.length, found, correct, priceCorrect };
}

/** Sum scores from several menus (or several runs). */
export function sumScores(scores: Score[]): Score {
  const total: Score = { expected: 0, extracted: 0, found: 0, correct: 0, priceCorrect: 0 };
  for (const s of scores) {
    total.expected += s.expected;
    total.extracted += s.extracted;
    total.found += s.found;
    total.correct += s.correct;
    total.priceCorrect += s.priceCorrect;
  }
  return total;
}

/** Recall, precision and price accuracy as fractions (0 when the denominator is 0). */
export function rates(s: Score): { recall: number; precision: number; priceAccuracy: number } {
  const div = (a: number, b: number): number => (b === 0 ? 0 : a / b);
  return {
    recall: div(s.found, s.expected),
    precision: div(s.correct, s.extracted),
    priceAccuracy: div(s.priceCorrect, s.found),
  };
}

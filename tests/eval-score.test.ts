import { describe, expect, it } from "vitest";
import { namesMatch, rates, scoreItems, sumScores } from "../eval/score.js";

describe("eval scoring", () => {
  it("matches names loosely but not emptily", () => {
    expect(namesMatch("Today's  Soup!", "todays soup")).toBe(true);
    expect(namesMatch("Brothy Noodles with tofu", "Brothy Noodles")).toBe(true);
    expect(namesMatch("Latte", "Espresso")).toBe(false);
    expect(namesMatch("!!!", "")).toBe(false);
  });

  it("counts found, correct and price-correct items", () => {
    const expected = [
      { name: "Latte", prices: [4.5, 5.25] },
      { name: "Espresso", prices: [3] },
      { name: "Muffin", prices: [3.5] },
    ];
    const extracted = [
      { name: "Latte (16oz)", price: 5.25 },
      { name: "Espresso", price: 2 },
      { name: "Invented Item", price: 1 },
    ];
    const score = scoreItems(expected, extracted);
    expect(score).toEqual({ expected: 3, extracted: 3, found: 2, correct: 2, priceCorrect: 1 });
    const r = rates(score);
    expect(r.recall).toBeCloseTo(2 / 3);
    expect(r.precision).toBeCloseTo(2 / 3);
    expect(r.priceAccuracy).toBeCloseTo(0.5);
  });

  it("sums scores and handles empty denominators", () => {
    expect(sumScores([])).toEqual({
      expected: 0,
      extracted: 0,
      found: 0,
      correct: 0,
      priceCorrect: 0,
    });
    expect(rates(sumScores([]))).toEqual({ recall: 0, precision: 0, priceAccuracy: 0 });
  });
});

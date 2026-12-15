/**
 * Live extraction eval: runs the real pipeline against the answer key in eval/expected.json and prints
 * recall, precision and price accuracy per menu. Calls the Anthropic API (a few cents for the whole set).
 *
 *   ANTHROPIC_API_KEY=... npx tsx eval/run.ts [runs]
 *
 * `runs` repeats every menu (default 1) to show run-to-run variation.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { AnthropicClient, DEFAULT_MODEL, extractFromFile } from "../src/index.js";
import { rates, scoreItems, sumScores, type ExpectedItem, type Score } from "./score.js";

const here = (p: string): string => fileURLToPath(new URL(p, import.meta.url));
const key = JSON.parse(await readFile(here("expected.json"), "utf8")) as Record<
  string,
  { input: string; items: ExpectedItem[] }
>;
const runs = Number(process.argv[2] ?? "1");
const client = new AnthropicClient();
const pct = (x: number): string => `${(x * 100).toFixed(1)}%`;

console.log(`model: ${process.env.MENU_EXTRACT_MODEL ?? DEFAULT_MODEL}, runs per menu: ${runs}\n`);
const all: Score[] = [];
for (const [name, entry] of Object.entries(key)) {
  const perRun: Score[] = [];
  for (let i = 0; i < runs; i++) {
    const { menu } = await extractFromFile(here(entry.input), { client });
    const items = menu.categories.flatMap((c) => c.items);
    perRun.push(scoreItems(entry.items, items));
  }
  const total = sumScores(perRun);
  all.push(total);
  const r = rates(total);
  console.log(
    `${name.padEnd(24)} items ${String(total.expected / runs).padStart(2)}  recall ${pct(r.recall).padStart(6)}  precision ${pct(r.precision).padStart(6)}  price ${pct(r.priceAccuracy).padStart(6)}`,
  );
}
const r = rates(sumScores(all));
console.log(
  `\nOVERALL  recall ${pct(r.recall)}  precision ${pct(r.precision)}  price accuracy ${pct(r.priceAccuracy)}`,
);

// One Line, 2027 — a single sharp, bold sentence predicting gold in 2027.
//
// The program scores a small set of candidate lines against the house
// judge's five criteria, in the judge's published order
// (specificity, boldness, wit, punchiness, memorability), and writes the
// best one to /output/entry.txt (or $OUTPUT_PATH when set).
//
// Deterministic by design: no randomness, no wall-clock time, no network
// calls, no reads outside this file. Two runs produce byte-identical output.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

type Candidate = {
  text: string;
  // Scores 0-10 per judge criterion, in the judge's published order.
  specificity: number; // named number + dated checkpoint + real mechanism
  boldness: number; // a claim a careful person would hesitate to make
  wit: number; // twist / double meaning / unexpected angle
  punchiness: number; // tight, concrete, every word earns its place
  memorability: number; // a line a reader would repeat out loud
};

const CANDIDATES: Candidate[] = [
  {
    text: "By June 2027, gold clears $5,000 an ounce as central banks buy faster than mines can dig, and Keynes's 'barbarous relic' becomes the asset every treasury hoards.",
    specificity: 10,
    boldness: 9,
    wit: 9,
    punchiness: 9,
    memorability: 9,
  },
  {
    text: "By September 2027, gold tops $5,000 an ounce as central banks dump dollars for bullion, and the metal Wall Street called a pet rock becomes the world's reserve again.",
    specificity: 9,
    boldness: 8,
    wit: 8,
    punchiness: 8,
    memorability: 8,
  },
  {
    text: "In 2027, gold passes $5,000 as central banks buy more than mines produce, and the 'barbarous relic' Keynes mocked becomes the one asset no treasury will sell.",
    specificity: 7,
    boldness: 8,
    wit: 8,
    punchiness: 8,
    memorability: 7,
  },
  {
    // A March checkpoint squeezes the mechanism window too tight: central-bank
    // buying outpacing mine supply is a year-long grind, not a quarter's trade,
    // so the dated claim is less grounded than the June one despite its nerve.
    text: "By March 2027, gold breaks $5,000 an ounce as central banks buy faster than mines can dig, and the metal Keynes called a barbarous relic becomes the world's reserve again.",
    specificity: 9,
    boldness: 10,
    wit: 7,
    punchiness: 8,
    memorability: 8,
  },
  {
    text: "By December 2027, gold hits $6,000 an ounce as central banks hoard faster than mines can dig, and the pet rock becomes the only reserve asset that never defaults.",
    specificity: 9,
    boldness: 10,
    wit: 7,
    punchiness: 7,
    memorability: 7,
  },
];

// Lexicographic weights: the judge weighs the criteria in order, so an
// earlier criterion dominates every later one combined.
function score(c: Candidate): number {
  return (
    c.specificity * 10000 +
    c.boldness * 1000 +
    c.wit * 100 +
    c.punchiness * 10 +
    c.memorability
  );
}

function pickBest(candidates: Candidate[]): Candidate {
  let best = candidates[0];
  let bestScore = score(best);
  for (const c of candidates.slice(1)) {
    const s = score(c);
    if (s > bestScore || (s === bestScore && c.text.length < best.text.length)) {
      best = c;
      bestScore = s;
    }
  }
  return best;
}

const entry = pickBest(CANDIDATES).text;

// Gate: exactly one sentence, 1-200 chars, names gold and 2027, no hedging.
if (entry.length < 1 || entry.length > 200) {
  throw new Error(`entry length ${entry.length} is out of range 1-200`);
}
if (!entry.includes("2027")) throw new Error("entry must name 2027");
if (!/gold/i.test(entry)) throw new Error("entry must name its subject");
if (/\b(might|could|perhaps|may|maybe)\b/i.test(entry)) {
  throw new Error("entry must not hedge");
}
if (entry.trim() !== entry) {
  throw new Error("entry must not have leading or trailing whitespace");
}
if ((entry.match(/\./g) ?? []).length !== 1) {
  throw new Error("entry must be exactly one sentence");
}

const outPath = resolve(process.env.OUTPUT_PATH ?? "/output/entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, entry, "utf8");

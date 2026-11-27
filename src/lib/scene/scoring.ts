import { compileSignals, type CompiledSignal, type SignalCategory } from "./lexicon";

export interface SignalHit {
  signal: string;
  category: SignalCategory;
  score: number;
  terms: string[];
}

const COMPILED = compileSignals();

/** Scores one block of text against every signal. */
export function scoreText(text: string, signals: CompiledSignal[] = COMPILED): SignalHit[] {
  const hits: SignalHit[] = [];
  const words = Math.max(1, text.match(/\S+/g)?.length ?? 1);
  // Normalize by length so long paragraphs do not dominate, but keep a floor.
  const lengthFactor = Math.min(1, 60 / words) * 0.6 + 0.4;
  for (const signal of signals) {
    const source = signal.excludePattern ? text.replace(signal.excludePattern, " ") : text;
    const matches = source.match(signal.pattern);
    if (!matches) continue;
    const terms = [...new Set(matches.map((m) => m.toLowerCase()))];
    hits.push({
      signal: signal.id,
      category: signal.category,
      score: matches.length * signal.weight * lengthFactor,
      terms,
    });
  }
  return hits;
}

/** Counts speakers suggested by quoted dialogue. */
export function dialogueSpeakers(text: string): number {
  const quotes = text.match(/["\u201c][^"\u201d]{2,}["\u201d]/g)?.length ?? 0;
  if (quotes >= 2) return 2;
  return quotes === 1 ? 1 : 0;
}

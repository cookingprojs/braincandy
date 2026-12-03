/**
 * Reading pace. One speed, in words per minute, drives the highlight, auto-scroll, Candy, and
 * narration, so they always stay together.
 *
 * The range is wide on purpose: from very slow, for children learning to read and readers
 * with dyslexia, to very fast, for skimmers. Steps are small at the slow end, where a few
 * words a minute matter, and larger at the fast end.
 */
export const PACE_STOPS = [
  20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200, 220, 250, 280, 320, 360, 400, 450, 500, 600, 700, 800,
  1000, 1200, 1500,
] as const;

export const PACE = { min: PACE_STOPS[0], max: PACE_STOPS[PACE_STOPS.length - 1]!, default: 220 } as const;

/** A sentence never flashes by faster than this, even when it is very short. */
const MIN_SENTENCE_MS = 300;

/** The nearest available pace. */
export function clampPace(wpm: number): number {
  if (!Number.isFinite(wpm)) return PACE.default;
  let best: number = PACE_STOPS[0];
  for (const stop of PACE_STOPS) if (Math.abs(stop - wpm) < Math.abs(best - wpm)) best = stop;
  return best;
}

/** The next slower (-1) or faster (+1) pace. */
export function stepPace(wpm: number, direction: 1 | -1): number {
  const i = PACE_STOPS.indexOf(clampPace(wpm) as (typeof PACE_STOPS)[number]);
  return PACE_STOPS[Math.min(PACE_STOPS.length - 1, Math.max(0, i + direction))]!;
}

/** How long reading a number of words takes at a pace, never less than `minimumMs`. */
export function readingTimeMs(words: number, wpm: number, minimumMs: number): number {
  return Math.max(minimumMs, (words / clampPace(wpm)) * 60_000);
}

/** How long a sentence stays highlighted at a given pace. */
export function sentenceDurationMs(sentence: string, wpm: number): number {
  return readingTimeMs(sentence.trim().split(/\s+/).filter(Boolean).length, wpm, MIN_SENTENCE_MS);
}

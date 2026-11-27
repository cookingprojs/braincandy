/**
 * Reading pace. One speed, in words per minute, drives the highlight and auto-scroll (and
 * later narration), so they always stay together.
 */
export const PACE = { min: 100, max: 450, step: 20, default: 220 } as const;
/** A sentence never flashes by faster than this, even when it is very short. */
const MIN_SENTENCE_MS = 900;

export function clampPace(wpm: number): number {
  return Math.min(PACE.max, Math.max(PACE.min, Math.round(wpm / PACE.step) * PACE.step));
}

/** How long a sentence stays highlighted at a given pace. */
export function sentenceDurationMs(sentence: string, wpm: number): number {
  const words = sentence.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(MIN_SENTENCE_MS, (words / clampPace(wpm)) * 60_000);
}

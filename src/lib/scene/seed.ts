/**
 * Deterministic variety: the same book, chapter, or passage always gets the same choice, and
 * different ones get different choices. FNV-1a, so it is fast and needs no randomness.
 */
export function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** One of `options`, chosen by `seed`. */
export function pickBy<T>(options: readonly T[], seed: number): T {
  return options[Math.abs(Math.floor(seed)) % options.length]!;
}

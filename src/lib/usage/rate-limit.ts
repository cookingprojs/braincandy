import { RATE_LIMITS, type RateLimitKey } from "./limits";

/**
 * Per-visitor request limit, counted in memory per server instance over one-minute windows.
 * It costs nothing to check, and stops one visitor or bot from using up the daily budgets.
 */
const WINDOW_MS = 60_000;
const MAX_TRACKED = 10_000;
const windows = new Map<string, { start: number; count: number }>();

export function allowRequest(kind: RateLimitKey, visitor: string, now: number = Date.now()): boolean {
  const key = `${kind}:${visitor}`;
  const entry = windows.get(key);
  if (!entry || now - entry.start >= WINDOW_MS) {
    if (windows.size >= MAX_TRACKED) windows.clear();
    windows.set(key, { start: now, count: 1 });
    return true;
  }
  entry.count++;
  return entry.count <= RATE_LIMITS[kind];
}

/** The visitor's address as reported by the hosting proxy. */
export function visitorKey(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}

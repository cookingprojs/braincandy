/**
 * Usage limits that keep BrainCandy inside the free plans it runs on.
 *
 * Free plan allowances, checked 2026-11-27:
 *   Turso Free: 5 GB storage, 500 million rows read and 10 million rows written per month.
 *     A query is charged for every row it scans, not only the rows it returns.
 *   Vercel Hobby: 1 million function calls, 4 hours of active CPU, 100 GB transfer per month.
 *   Cloudflare Workers AI Free: 10,000 neurons a day. A FLUX.1 schnell cover (1024 square,
 *     4 steps) is about 57 neurons; an Aura voice line is about 1.4 neurons per character
 *     (lines are at most 240 characters, about 330 neurons). 140 covers and 8 lines use about
 *     8,000 + 2,600 at most, about 9,100 on typical lines. Covers come first: they show on
 *     every shelf. The daily cover job runs just after the allowance resets (00:00 UTC).
 *     On the free plan, work past the allowance is refused, never billed.
 *
 * The daily budgets below are set well under those allowances. When a budget is used up,
 * the app keeps serving books it has already checked and pauses new work until the next
 * day (UTC).
 */
export const DAILY_BUDGETS = {
  /** New books checked (rights, text download, quality). About 6 rows written each. */
  libraryChecks: 600,
  /** Live searches sent to library APIs. */
  librarySearches: 2_000,
  /** Comments and replies posted (2 rows written each). */
  comments: 3_000,
  /** Likes and unlikes on books and comments (2 rows written each). */
  likes: 20_000,
  /** Reports on comments. */
  reports: 1_000,
  /** Diagnostic events sent from the diagnostics link (1 row each). */
  diagnostics: 500,
  /** AI cover paintings made with Cloudflare Workers AI (1 row written each, about 22 KB). */
  aiCovers: 90,
  /** Trailer voice-over lines spoken by Cloudflare Workers AI (1 row written each, about 35 KB). */
  aiVoiceLines: 24,
  /**
   * Cover paintings made with Agnes AI when Workers AI cannot paint (1 row written each,
   * about 80 KB). Free at $0 a picture on an account without a payment method. Painted
   * by the daily job and, as readers browse, for the books they are shown.
   */
  agnesCovers: 500,
} as const;

export type BudgetKey = keyof typeof DAILY_BUDGETS;

/** Requests per visitor per minute, per server instance. */
export const RATE_LIMITS = {
  search: 20,
  feed: 60,
  chapters: 120,
  trailers: 120,
  comment: 10,
  like: 60,
  report: 10,
  social: 120,
  diagnostics: 60,
  covers: 240,
  voice: 120,
  // Studio narration clips: about 15 sentences a minute while listening, plus a few ahead.
  narration: 240,
} as const;

export type RateLimitKey = keyof typeof RATE_LIMITS;

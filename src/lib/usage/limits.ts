/**
 * Usage limits that keep BrainCandy inside the free plans it runs on.
 *
 * Free plan allowances, checked 2026-11-27:
 *   Turso Free: 5 GB storage, 500 million rows read and 10 million rows written per month.
 *     A query is charged for every row it scans, not only the rows it returns.
 *   Vercel Hobby: 1 million function calls, 4 hours of active CPU, 100 GB transfer per month.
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
} as const;

export type RateLimitKey = keyof typeof RATE_LIMITS;

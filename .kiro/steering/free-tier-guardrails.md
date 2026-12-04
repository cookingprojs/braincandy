---
inclusion: always
---

# Free-Tier Guardrails (permanent)

BrainCandy runs entirely on free plans and must never cost money. These rules apply to all current and future code, services, and sessions. Never remove a guardrail; tighten it instead.

## Rules

1. **No paid plans, no cards.** Only use services whose free plan needs no payment method, so they can block usage but never bill. Record each service and its free allowance in `src/lib/usage/limits.ts` and in `ASSETS.md`.
2. **Every free service gets a budget before it is used.** Add a daily budget to `DAILY_BUDGETS` in `src/lib/usage/limits.ts`, set well below the free allowance, and call `spendBudget()` before the costly work. When a budget is used up, keep serving what already exists and pause new work until the next day.
3. **Every public endpoint that triggers costly work has a rate limit** in `RATE_LIMITS`, checked with `allowRequest()` before any work.
4. **No full-table scans on large tables.** The database charges for every row a query scans. Queries on tables that can grow beyond a few thousand rows must use an index or the full-text index (`gutenberg_fts`). `LIKE '%…%'` on a large table is not allowed.
5. **Write only what changed.** Refreshes insert new rows; they do not rewrite existing ones. Prefer `INSERT OR IGNORE` over upserts for bulk data.
6. **Background jobs have hard caps** (items per run and per day), log their usage, and report budgets (see `/api/cron/daily`). AI covers stop at 90 paintings a day (a daily job at 00:20 UTC, just after the allowance resets) and trailer voice-over at 24 lines a day.
7. **Cache before you query.** Reuse results for repeated requests (feed cache, CDN caching on chapter responses, text cache with a fixed size).
8. **External libraries are called politely**: one request per second per host, a descriptive User-Agent, backoff on 429 and 503.
9. **When adding a feature, state its cost.** In the pull request and the decision log, note which allowance it uses (rows read, rows written, function time, images) and which guardrail covers it.

## Current allowances (checked 2026-11-27)

| Service | Free allowance | Guardrail |
|---------|----------------|-----------|
| Turso Free | 5 GB storage, 500 million rows read and 10 million rows written per month; archived after 10 days idle | Full-text index for lookups, add-only weekly index refresh, daily budgets, feed cache, daily job keeps it active |
| Vercel Hobby | 1 million function calls, 4 hours active CPU, 100 GB transfer per month; one daily cron job | Rate limits, CDN caching, background work capped by budgets |
| Cloudflare Workers AI Free (covers, trailer voice) | 10,000 neurons a day (a cover about 57, a voice line about 1.4 per character) | 90 covers and 24 lines a day, about 9,350 neurons; past the allowance the free plan refuses, never bills |
| Agnes AI (covers when Workers AI cannot paint) | Image generation at a trial price of $0; the account has no payment method, so it cannot bill | 500 paintings a day (`agnesCovers`, by the daily job and as readers browse); its free plan allows about 10 a minute, so a 429 rests it 65 s and a 402 until the next UTC day; the key only in Vercel (`AGNES_API_KEY`) |
| Project Gutenberg mirror, Internet Archive | Polite automated access | One request per second per host, daily check and search budgets |

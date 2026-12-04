import { db } from "@/lib/db/client";
import { dedupeWorks } from "@/lib/recommend/dedupe";
import { SOURCES } from "@/lib/sources/registry";
import { spendBudget } from "@/lib/usage/budget";
import { ftsQuery } from "@/lib/sources/gutenberg/index-store";
import { getChapters } from "./service";
import { addCandidates, getBooksByIds, type CatalogBook } from "./store";
import { ensureStarterShelf } from "./starter-shelf";

/** Books found by search are kept apart from the theme feeds. */
const SEARCH_THEME = "search";
const MAX_RESULTS = 30;
const PER_SOURCE = 10;
/** New matches checked per search, in the background. */
const CHECK_PER_SEARCH = 6;
const MIN_QUERY = 2;

export interface SearchResult {
  /** Books that have passed every check, ready to show. */
  books: CatalogBook[];
  /** Matches still being checked. When above zero, searching again shortly may show more. */
  pending: string[];
}

/** Checked books whose title or author matches, through the full-text index (no table scan). */
async function readyMatches(text: string): Promise<string[]> {
  const query = ftsQuery(text);
  if (!query) return [];
  const client = await db();
  const result = await client.execute({
    sql: `SELECT id FROM books_fts WHERE books_fts MATCH ? ORDER BY bm25(books_fts, 0.0, 10.0, 5.0) LIMIT ?`,
    args: [`{title author} : (${query})`, MAX_RESULTS],
  });
  return result.rows.map((r) => String(r.id));
}

async function candidateIds(ids: string[]): Promise<string[]> {
  if (ids.length === 0) return [];
  const client = await db();
  const result = await client.execute({
    sql: `SELECT id FROM books WHERE status = 'candidate' AND id IN (${ids.map(() => "?").join(",")})`,
    args: ids,
  });
  return result.rows.map((r) => String(r.id));
}

/**
 * Searches by title or author. Books that already passed every check are returned at once.
 * Matching books from the libraries are recorded and returned as `pending`; call
 * `checkPending` in the background so they appear on the next search. Unchecked books are
 * never returned.
 */
export async function searchBooks(text: string): Promise<SearchResult> {
  const query = text.trim().slice(0, 100);
  if (query.length < MIN_QUERY) return { books: [], pending: [] };
  await ensureStarterShelf();
  const books = dedupeWorks(await getBooksByIds(await readyMatches(query)));
  return { books, pending: [] };
}

// Queries this server has already looked up in the libraries recently.
const looked = new Map<string, number>();
const LOOK_AGAIN_MS = 30 * 60_000;

/** Whether a query still needs a library lookup (one per query per half hour per server). */
export function needsLookup(text: string): boolean {
  const query = text.trim().slice(0, 100).toLowerCase();
  if (query.length < MIN_QUERY) return false;
  const at = looked.get(query);
  return !at || Date.now() - at > LOOK_AGAIN_MS;
}

/**
 * Looks the query up in the libraries, adds what they have as candidates, and checks a few,
 * after the answer has gone back: search answers at once with the books already checked,
 * and the page asks again for the ones this finds. Live searches draw on a daily budget.
 */
export async function lookUpInLibraries(text: string): Promise<void> {
  const query = text.trim().slice(0, 100);
  if (query.length < MIN_QUERY) return;
  looked.set(query.toLowerCase(), Date.now());
  if (looked.size > 2000) looked.delete(looked.keys().next().value!);
  const found = await Promise.all(
    SOURCES.map(async (s) =>
      (await spendBudget("librarySearches")) ? s.search(query, PER_SOURCE).catch(() => []) : [],
    ),
  );
  const fromSources = found.flat();
  await addCandidates(fromSources, SEARCH_THEME);
  const pending = (await candidateIds(fromSources.map((b) => b.id))).slice(0, CHECK_PER_SEARCH);
  await checkPending(pending);
}

/** Checks pending search matches one source at a time, as the feed does. */
export async function checkPending(ids: string[]): Promise<void> {
  for (const id of ids) await getChapters(id);
}

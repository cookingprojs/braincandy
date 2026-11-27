import { db } from "@/lib/db/client";
import { dedupeWorks } from "@/lib/recommend/dedupe";
import { SOURCES } from "@/lib/sources/registry";
import { useBudget } from "@/lib/usage/budget";
import { likePattern } from "@/lib/sources/gutenberg/index-store";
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

async function readyMatches(text: string): Promise<string[]> {
  const client = await db();
  const pattern = likePattern(text);
  const result = await client.execute({
    sql: `SELECT id FROM books WHERE status = 'ready' AND (title LIKE ? ESCAPE '\\' OR author LIKE ? ESCAPE '\\')
          ORDER BY (title LIKE ? ESCAPE '\\') DESC, popularity DESC LIMIT ?`,
    args: [pattern, pattern, pattern, MAX_RESULTS],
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

  // Live library searches draw on a daily budget. When it is used up, search still returns
  // every matching book that has already passed its checks.
  const found = await Promise.all(
    SOURCES.map(async (s) => ((await useBudget("librarySearches")) ? s.search(query, PER_SOURCE).catch(() => []) : [])),
  );
  const fromSources = found.flat();
  await addCandidates(fromSources, SEARCH_THEME);
  const pending = (await candidateIds(fromSources.map((b) => b.id))).slice(0, CHECK_PER_SEARCH);

  const books = dedupeWorks(await getBooksByIds(await readyMatches(query)));
  return { books, pending };
}

/** Checks pending search matches one source at a time, as the feed does. */
export async function checkPending(ids: string[]): Promise<void> {
  for (const id of ids) await getChapters(id);
}

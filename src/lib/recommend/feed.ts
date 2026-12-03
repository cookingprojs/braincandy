import { rankByTaste } from "./taste";
import { listReady, type CatalogBook } from "@/lib/catalog/store";
import { SOURCES } from "@/lib/sources/registry";
import { dedupeWorks } from "./dedupe";

/**
 * Builds the discovery feed for a theme from verified books.
 * Sources count popularity differently (Gutenberg counts recent downloads, the Internet
 * Archive counts all-time views), so books are ranked within each source and the sources
 * are interleaved. Duplicate works and volumes of the same set are collapsed.
 */
const SCAN_LIMIT = 300;
/** Ordered feeds are reused for a minute per server, so scrolling does not re-read the database. */
const CACHE_MS = 60_000;
const cache = new Map<string, { at: number; ordered: Promise<CatalogBook[]> }>();

export function orderedFeed(themeId: string): Promise<CatalogBook[]> {
  const hit = cache.get(themeId);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.ordered;
  const ordered = listReady({ themeId, limit: SCAN_LIMIT }).then((ready) => dedupeWorks(interleaveBySource(ready)));
  cache.set(themeId, { at: Date.now(), ordered });
  ordered.catch(() => cache.delete(themeId));
  return ordered;
}

function interleaveBySource(books: CatalogBook[]): CatalogBook[] {
  // Sources take turns in registry order, so the curated classics lead the feed.
  const queues = new Map<string, CatalogBook[]>(SOURCES.map((s) => [s.id, []]));
  for (const book of books) queues.set(book.source, [...(queues.get(book.source) ?? []), book]);
  const lists = [...queues.values()];
  const out: CatalogBook[] = [];
  for (let i = 0; out.length < books.length; i++) {
    for (const list of lists) if (list[i]) out.push(list[i]!);
  }
  return out;
}

export interface FeedPage {
  books: CatalogBook[];
  nextOffset: number | null;
  /** Verified books available before de-duplication; used to decide when to top up. */
  poolSize: number;
}

export async function feedPage(themeId: string, offset: number, limit: number, like = ""): Promise<FeedPage> {
  // The reader's own words about what they like reorder the cached pool (no extra reads).
  const ordered = like ? rankByTaste(await orderedFeed(themeId), like) : await orderedFeed(themeId);
  const books = ordered.slice(offset, offset + limit);
  const next = offset + books.length;
  return { books, nextOffset: next < ordered.length ? next : null, poolSize: ordered.length };
}

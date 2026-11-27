import { parseChapters } from "@/lib/content/parse/chapters";
import { checkQuality } from "@/lib/content/quality";
import type { Chapter } from "@/lib/content/types";
import { SourceError } from "@/lib/sources/http";
import { spendBudget } from "@/lib/usage/budget";
import { SOURCES, sourceFor } from "@/lib/sources/registry";
import type { SourceAdapter } from "@/lib/sources/types";
import {
  addCandidates,
  countReady,
  getCatalogBook,
  getCursor,
  listCandidates,
  markAttempt,
  markReady,
  markRejected,
  setCursor,
  type CatalogBook,
} from "./store";
import { getCachedText, putCachedText } from "./text-cache";

const DISCOVER_PAGE_SIZE = 20;
const inflight = new Map<string, Promise<Chapter[] | null>>();

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Prepares one book live: confirms its rights with the source, fetches the text, parses it,
 * and checks it is real, readable content for that title. Passing books are cached and
 * marked ready. Failing books are marked rejected with the reason, so they are never shown.
 */
async function prepare(book: CatalogBook): Promise<Chapter[] | null> {
  const adapter = sourceFor(book.source);
  if (!adapter) {
    await markRejected(book.id, `unknown source ${book.source}`);
    return null;
  }
  const verified = await adapter.verify(book);
  if (!verified) {
    await markRejected(book.id, "rights not confirmed by the source");
    return null;
  }
  const chapters = parseChapters(await adapter.fetchText(verified));
  const report = checkQuality(chapters, verified.title, {
    requireTitleMatch: adapter.requiresTitleMatch,
    author: verified.author,
  });
  if (!report.ok) {
    await markRejected(book.id, report.reasons.join("; "));
    return null;
  }
  await putCachedText(book.id, chapters);
  await markReady(verified, { wordCount: report.wordCount, chapterCount: chapters.length });
  return chapters;
}

/**
 * Returns a book's chapters, fetching them live on first use. Concurrent requests for the
 * same book share one fetch. Returns null if the book is unknown or failed its checks.
 */
export async function getChapters(bookId: string): Promise<Chapter[] | null> {
  const cached = await getCachedText(bookId);
  if (cached) return cached;
  const running = inflight.get(bookId);
  if (running) return running;

  const job = (async () => {
    const book = await getCatalogBook(bookId);
    if (!book || book.status === "rejected") return null;
    // Checking a new book costs library requests and database writes, so it draws on the
    // daily budget. Reading a book that already passed its checks never does.
    if (book.status === "candidate" && !(await spendBudget("libraryChecks"))) return null;
    try {
      return await prepare(book);
    } catch (error) {
      if (error instanceof SourceError && error.permanent) {
        await markRejected(bookId, `source unavailable: ${describe(error)}`);
      } else {
        // A network problem is not the book's fault: count the attempt and retry later.
        await markAttempt(bookId);
        console.warn(`prepare ${bookId} failed: ${describe(error)}`);
      }
      return null;
    }
  })().finally(() => inflight.delete(bookId));
  inflight.set(bookId, job);
  return job;
}

/** Pulls the next page of candidates from one source. Returns how many were added. */
async function discoverFrom(
  source: SourceAdapter,
  themeId: string,
  tags: string[],
  allowSlowSetup: boolean,
): Promise<number> {
  const position = await getCursor(source.id, themeId);
  if (position.exhausted) return 0;
  try {
    const page = await source.discover({ tags, cursor: position.cursor, limit: DISCOVER_PAGE_SIZE, allowSlowSetup });
    if (page.deferred) return 0;
    await addCandidates(page.books, themeId);
    await setCursor(source.id, themeId, page.cursor);
    return page.books.length;
  } catch (error) {
    console.warn(`discover from ${source.id} failed: ${describe(error)}`);
    return 0;
  }
}

/** Candidates waiting in one source's queue, discovering more when the queue is empty. */
async function nextFrom(
  source: SourceAdapter,
  themeId: string,
  tags: string[],
  limit: number,
  allowSlowSetup: boolean,
): Promise<CatalogBook[]> {
  const queued = await listCandidates(themeId, source.id, limit);
  if (queued.length > 0 || (await discoverFrom(source, themeId, tags, allowSlowSetup)) === 0) return queued;
  return listCandidates(themeId, source.id, limit);
}

/**
 * Keeps at least `target` verified books ready for a theme, so readers never wait on a
 * check. Draws from every source in turn so the feed mixes libraries. Checks at most
 * `budget` candidates per call. Safe to run in the background.
 */
export async function topUpPool(
  themeId: string,
  tags: string[],
  target: number,
  budget = 12,
  options: { allowSlowSetup?: boolean } = {},
): Promise<number> {
  let checked = 0;
  while (checked < budget && (await countReady(themeId)) < target) {
    const perSource = Math.max(1, Math.ceil((budget - checked) / SOURCES.length));
    const queues = await Promise.all(
      SOURCES.map((source) => nextFrom(source, themeId, tags, perSource, options.allowSlowSetup ?? false)),
    );
    if (queues.every((queue) => queue.length === 0)) break;
    // Sources run in parallel; books within a source run one at a time to stay polite.
    await Promise.all(
      queues.map(async (queue) => {
        for (const book of queue) {
          await getChapters(book.id);
          checked++;
        }
      }),
    );
  }
  return countReady(themeId);
}

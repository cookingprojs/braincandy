import type { Chapter } from "@/lib/content/types";
import { isOwnBook, ownChapter } from "@/lib/library/own-books";
import { chapterUrl } from "./prefetch";

/**
 * Loads every chapter of a book for searching it, one at a time, keeping what it loaded for
 * the visit so a second search is instant. Catalog chapters are spaced out to stay under the
 * chapters rate limit (120 a minute; see RATE_LIMITS); downloaded chapters come from the
 * offline cache through the service worker, and the reader's own books from this device.
 */
const SPACING_MS = 520;
const loaded = new Map<string, Map<number, Chapter>>();

export function loadedChapters(bookId: string): Chapter[] {
  return [...(loaded.get(bookId)?.values() ?? [])];
}

export async function loadWholeBook(
  bookId: string,
  chapterCount: number,
  known: Chapter[],
  onChapter: (chapter: Chapter, done: number) => void,
  signal: AbortSignal,
): Promise<void> {
  const store = loaded.get(bookId) ?? new Map<number, Chapter>();
  loaded.set(bookId, store);
  for (const c of known) store.set(c.index, c);
  const own = isOwnBook(bookId);
  for (let i = 0; i < chapterCount; i++) {
    if (signal.aborted) return;
    let chapter = store.get(i);
    if (!chapter) {
      if (own) chapter = (await ownChapter(bookId, i))?.chapter;
      else {
        const response = await fetch(chapterUrl(bookId, i), { signal });
        if (!response.ok) throw new Error(String(response.status));
        chapter = ((await response.json()) as { chapter: Chapter }).chapter;
        if (i + 1 < chapterCount) await new Promise((r) => setTimeout(r, SPACING_MS));
      }
      if (!chapter) throw new Error("missing");
      store.set(i, chapter);
    }
    onChapter(chapter, i + 1);
  }
}

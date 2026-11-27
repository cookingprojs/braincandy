/**
 * Asks the server for a book's first chapter in the background. The server fetches and
 * caches the text, and the browser keeps the response, so opening the book is instant.
 * Each book is prefetched at most once per page load.
 */
const requested = new Set<string>();

export function chapterUrl(bookId: string, chapterIndex: number): string {
  return `/api/books/${encodeURIComponent(bookId)}/chapters/${chapterIndex}`;
}

export function prefetchOpening(bookId: string): void {
  prefetchChapter(bookId, 0);
}

export function prefetchChapter(bookId: string, chapterIndex: number): void {
  const key = `${bookId}:${chapterIndex}`;
  if (requested.has(key)) return;
  requested.add(key);
  fetch(chapterUrl(bookId, chapterIndex)).catch(() => requested.delete(key));
}

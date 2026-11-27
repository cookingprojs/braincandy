"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Bookmarks, kept in the browser per book. Like reading progress, nothing is sent to the
 * server, and saved values are validated so a damaged entry never breaks the reader.
 */
export interface Bookmark {
  chapter: number;
  block: number;
  /** The opening words of the marked paragraph, shown in the bookmark list. */
  excerpt: string;
  createdAt: number;
}

const KEY_PREFIX = "braincandy:bookmarks:";
/** Keeps storage small; older bookmarks beyond this are dropped. */
export const MAX_BOOKMARKS = 200;
const EXCERPT_LENGTH = 90;
const EMPTY: Bookmark[] = [];

function isBookmark(value: unknown): value is Bookmark {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    [v.chapter, v.block, v.createdAt].every((n) => typeof n === "number" && Number.isInteger(n) && n >= 0) &&
    typeof v.excerpt === "string"
  );
}

/** Turns any saved value into a valid bookmark list in reading order, one per place. */
export function sanitizeBookmarks(value: unknown): Bookmark[] {
  if (!Array.isArray(value)) return EMPTY;
  const byPlace = new Map<string, Bookmark>();
  for (const item of value.filter(isBookmark).slice(-MAX_BOOKMARKS)) {
    byPlace.set(`${item.chapter}:${item.block}`, {
      chapter: item.chapter,
      block: item.block,
      excerpt: item.excerpt.slice(0, EXCERPT_LENGTH + 1),
      createdAt: item.createdAt,
    });
  }
  return [...byPlace.values()].sort((a, b) => a.chapter - b.chapter || a.block - b.block);
}

/** The opening words of a paragraph, without emphasis marks, cut at a word boundary. */
export function excerptOf(text: string): string {
  const plain = text.replace(/_/g, "").replace(/\s+/g, " ").trim();
  if (plain.length <= EXCERPT_LENGTH) return plain;
  const cut = plain.slice(0, EXCERPT_LENGTH);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > EXCERPT_LENGTH / 2 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.]+$/, "")}…`;
}

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: Bookmark[] }>();

function read(bookId: string): Bookmark[] {
  try {
    const raw = window.localStorage.getItem(KEY_PREFIX + bookId);
    const cached = cache.get(bookId);
    if (cached && cached.raw === raw) return cached.value;
    const value = sanitizeBookmarks(raw ? JSON.parse(raw) : []);
    cache.set(bookId, { raw, value });
    return value;
  } catch {
    return EMPTY;
  }
}

function write(bookId: string, bookmarks: Bookmark[]): void {
  try {
    window.localStorage.setItem(KEY_PREFIX + bookId, JSON.stringify(bookmarks.slice(-MAX_BOOKMARKS)));
  } catch {
    // Storage can be full or disabled; the change then lasts until the page closes.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

/** The book's bookmarks, with actions to add and remove them. */
export function useBookmarks(bookId: string) {
  const bookmarks = useSyncExternalStore(
    subscribe,
    () => read(bookId),
    () => EMPTY,
  );

  const add = useCallback(
    (place: { chapter: number; block: number }, excerpt: string) =>
      write(bookId, sanitizeBookmarks([...read(bookId), { ...place, excerpt, createdAt: Date.now() }])),
    [bookId],
  );

  const remove = useCallback(
    (place: { chapter: number; block: number }) =>
      write(
        bookId,
        read(bookId).filter((b) => b.chapter !== place.chapter || b.block !== place.block),
      ),
    [bookId],
  );

  return { bookmarks, add, remove };
}

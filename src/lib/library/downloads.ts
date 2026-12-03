"use client";

import { useSyncExternalStore } from "react";
import { chapterUrl } from "@/lib/reading/prefetch";

/**
 * Offline downloads. Downloading a book stores every chapter (and its reading page) in the
 * browser's cache, which the service worker serves when there is no connection. A list of
 * downloads is kept so the Library can show them and the reader can remove them.
 */
export interface Download {
  title: string;
  author: string;
  chapters: number;
  bytes: number;
  at: number;
}

const CACHE = "braincandy-books";
const KEY = "braincandy:downloads";
/** One chapter at a time, spaced out, so a long book stays within the chapter rate limit. */
const SPACING_MS = 550;

export const downloadsSupported = () =>
  typeof window !== "undefined" && "caches" in window && "serviceWorker" in navigator;

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: Record<string, Download> } = { raw: null, value: {} };

function read(): Record<string, Download> {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== cache.raw) {
      const parsed: unknown = raw ? JSON.parse(raw) : {};
      cache = { raw, value: parsed && typeof parsed === "object" ? (parsed as Record<string, Download>) : {} };
    }
  } catch {
    cache = { raw: null, value: {} };
  }
  return cache.value;
}

function write(value: Record<string, Download>): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // The list is a convenience; the cached chapters still work without it.
  }
  listeners.forEach((n) => n());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

const EMPTY: Record<string, Download> = {};
export function useDownloads(): Record<string, Download> {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Loads a page and its script files once, so the service worker keeps them and the page
 * also works offline (for example the Library, to find downloads without a connection).
 */
async function warmPage(path: string): Promise<void> {
  try {
    const html = await (await fetch(path)).text();
    const files = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map((m) => m[1]!);
    await Promise.all([...new Set(files)].map((f) => fetch(f).catch(() => null)));
  } catch {
    // Best effort: the book itself is already stored.
  }
}

/**
 * Downloads every chapter of a catalog book. Calls `onProgress` after each chapter. If the
 * connection drops, what was downloaded stays, and downloading again continues from there.
 */
export async function downloadBook(
  book: { id: string; title: string; author: string; chapterCount: number },
  onProgress: (done: number) => void,
): Promise<void> {
  const store = await caches.open(CACHE);
  let bytes = 0;
  for (let i = 0; i < book.chapterCount; i++) {
    const url = chapterUrl(book.id, i);
    let cached = await store.match(url);
    if (!cached) {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Chapter ${i + 1} could not be downloaded.`);
      await store.put(url, response.clone());
      cached = response;
      await sleep(SPACING_MS);
    }
    bytes += (await cached.clone().blob()).size;
    onProgress(i + 1);
  }
  // The reading page itself, so the book opens offline from the Library.
  const page = `/read/${encodeURIComponent(book.id)}`;
  const pageResponse = await fetch(page);
  if (pageResponse.ok) await store.put(page, pageResponse);
  await warmPage("/library");
  write({
    ...read(),
    [book.id]: { title: book.title, author: book.author, chapters: book.chapterCount, bytes, at: Date.now() },
  });
}

export async function removeDownload(bookId: string): Promise<void> {
  const store = await caches.open(CACHE);
  const prefix = `/api/books/${encodeURIComponent(bookId)}/chapters/`;
  for (const request of await store.keys()) {
    const path = new URL(request.url).pathname;
    if (path.startsWith(prefix) || path === `/read/${encodeURIComponent(bookId)}`) await store.delete(request);
  }
  const next = { ...read() };
  delete next[bookId];
  write(next);
}

/** A size in readable units, for showing storage use. */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

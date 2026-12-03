"use client";

import { useEffect, useState } from "react";
import { firstStoryChapter } from "@/lib/content/front-matter";
import type { Chapter } from "@/lib/content/types";
import type { ImportedBook } from "./import";
import { removeOwnAudio } from "./own-audio";

/**
 * The reader's own books, stored on this device in IndexedDB (books are too large for
 * localStorage). Nothing is sent to the server, and no one else can see them.
 */
export interface OwnBook extends ImportedBook {
  id: string;
  addedAt: number;
}

export interface OwnBookSummary {
  id: string;
  title: string;
  author: string;
  addedAt: number;
  chapterCount: number;
}

/** Own books have ids that can never collide with catalog ids ("gutenberg-84", "archive-..."). */
export const OWN_PREFIX = "own-";
export const isOwnBook = (id: string) => id.startsWith(OWN_PREFIX);

const DB = "braincandy";
const STORE = "own-books";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = work(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

const listeners = new Set<() => void>();
const changed = () => listeners.forEach((n) => n());

export async function addOwnBook(book: ImportedBook): Promise<OwnBook> {
  const own: OwnBook = { ...book, id: `${OWN_PREFIX}${crypto.randomUUID()}`, addedAt: Date.now() };
  await run("readwrite", (s) => s.put(own));
  changed();
  return own;
}

export async function getOwnBook(id: string): Promise<OwnBook | null> {
  return ((await run("readonly", (s) => s.get(id))) as OwnBook | undefined) ?? null;
}

export async function removeOwnBook(id: string): Promise<void> {
  await run("readwrite", (s) => s.delete(id));
  // Its audiobook goes with it.
  await removeOwnAudio(id);
  changed();
}

export async function listOwnBooks(): Promise<OwnBookSummary[]> {
  const all = (await run("readonly", (s) => s.getAll())) as OwnBook[];
  return all
    .map(({ id, title, author, addedAt, chapters }) => ({ id, title, author, addedAt, chapterCount: chapters.length }))
    .sort((a, b) => b.addedAt - a.addedAt);
}

/** A chapter of an own book in the shape the reader loads catalog chapters in. */
export async function ownChapter(
  id: string,
  index: number,
): Promise<{ chapter: Chapter; contents: Array<{ index: number; title: string }>; startIndex: number } | null> {
  const book = await getOwnBook(id);
  const chapter = book?.chapters[index];
  if (!book || !chapter) return null;
  return {
    chapter,
    contents: book.chapters.map((c) => ({ index: c.index, title: c.title })),
    startIndex: firstStoryChapter(book.chapters),
  };
}

/** The own books on this device, kept up to date as books are added or removed. */
export function useOwnBooks(): OwnBookSummary[] | null {
  const [books, setBooks] = useState<OwnBookSummary[] | null>(null);
  useEffect(() => {
    let live = true;
    const refresh = () =>
      listOwnBooks()
        .then((list) => live && setBooks(list))
        .catch(() => live && setBooks([]));
    refresh();
    listeners.add(refresh);
    return () => {
      live = false;
      listeners.delete(refresh);
    };
  }, []);
  return books;
}

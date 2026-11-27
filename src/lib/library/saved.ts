"use client";

import { useSyncExternalStore } from "react";

/**
 * Saved books, kept in the browser (no account needed). The Library page lists them.
 */
export interface SavedBook {
  id: string;
  title: string;
  author: string;
  savedAt: number;
}

const KEY = "braincandy:saved";
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: SavedBook[] } = { raw: null, value: [] };

function isSaved(value: unknown): value is SavedBook {
  const v = value as Record<string, unknown> | null;
  return (
    typeof v?.id === "string" &&
    typeof v.title === "string" &&
    typeof v.author === "string" &&
    typeof v.savedAt === "number"
  );
}

function read(): SavedBook[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw === cache.raw) return cache.value;
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cache = { raw, value: Array.isArray(parsed) ? parsed.filter(isSaved) : [] };
  } catch {
    cache = { raw: null, value: [] };
  }
  return cache.value;
}

function write(books: SavedBook[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(books));
  } catch {
    // Storage can be full or disabled; the change then lasts for this visit only.
  }
  listeners.forEach((notify) => notify());
}

export function toggleSaved(book: Omit<SavedBook, "savedAt">): boolean {
  const books = read();
  const exists = books.some((b) => b.id === book.id);
  write(exists ? books.filter((b) => b.id !== book.id) : [{ ...book, savedAt: Date.now() }, ...books]);
  return !exists;
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  const onStorage = (e: StorageEvent) => e.key === KEY && notify();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: SavedBook[] = [];

export function useSavedBooks(): SavedBook[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

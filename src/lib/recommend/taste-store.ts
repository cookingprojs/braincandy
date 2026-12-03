"use client";

import { useSyncExternalStore } from "react";

/** What the reader wrote about what they like to read. Kept on this device only. */
const KEY = "braincandy:taste";
export const MAX_TASTE = 200;
const listeners = new Set<() => void>();

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function saveTaste(text: string): void {
  try {
    const value = text.trim().slice(0, MAX_TASTE);
    if (value) window.localStorage.setItem(KEY, value);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Lasts for this visit only.
  }
  listeners.forEach((n) => n());
}

export function useTaste(): string {
  return useSyncExternalStore(
    (n) => {
      listeners.add(n);
      return () => listeners.delete(n);
    },
    read,
    () => "",
  );
}

/** The feed address with the reader's taste, when they gave one. */
export function feedUrl(offset: number, limit: number, taste: string): string {
  const like = taste ? `&like=${encodeURIComponent(taste)}` : "";
  return `/api/feed?offset=${offset}&limit=${limit}${like}`;
}

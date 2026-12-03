"use client";

import { useEffect, useState } from "react";
import { TRAILER_VERSION, type TrailerData } from "@/lib/trailers/build";
import type { TrailerBuzz } from "@/lib/trailers/buzz";

/** A stored trailer plus what readers say about the book, as the trailer API sends it. */
export type TrailerView = TrailerData & { buzz?: TrailerBuzz };

const cache = new Map<string, Promise<TrailerView | null>>();

/** Loads a book's trailer once per page visit. Starts only when `enabled` becomes true. */
export function loadTrailer(bookId: string): Promise<TrailerView | null> {
  let job = cache.get(bookId);
  if (!job) {
    // The format version is in the URL, so cached copies of an older format are never used.
    job = fetch(`/api/books/${encodeURIComponent(bookId)}/trailer?v=${TRAILER_VERSION}`)
      .then((r) => (r.ok ? (r.json() as Promise<TrailerView>) : null))
      .catch(() => null);
    cache.set(bookId, job);
  }
  return job;
}

export function useTrailer(bookId: string, enabled: boolean): { trailer: TrailerView | null; failed: boolean } {
  const [state, setState] = useState<{ id: string; trailer: TrailerView | null; failed: boolean } | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void loadTrailer(bookId).then((trailer) => {
      if (!cancelled) setState({ id: bookId, trailer, failed: trailer === null });
    });
    return () => {
      cancelled = true;
    };
  }, [bookId, enabled]);
  const current = state?.id === bookId ? state : null;
  return { trailer: current?.trailer ?? null, failed: current?.failed ?? false };
}

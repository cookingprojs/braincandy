"use client";

import { useEffect, useState } from "react";
import { TRAILER_VERSION, type TrailerData } from "@/lib/trailers/build";

const cache = new Map<string, Promise<TrailerData | null>>();

/** Loads a book's trailer once per page visit. Starts only when `enabled` becomes true. */
export function loadTrailer(bookId: string): Promise<TrailerData | null> {
  let job = cache.get(bookId);
  if (!job) {
    // The format version is in the URL, so cached copies of an older format are never used.
    job = fetch(`/api/books/${encodeURIComponent(bookId)}/trailer?v=${TRAILER_VERSION}`)
      .then((r) => (r.ok ? (r.json() as Promise<TrailerData>) : null))
      .catch(() => null);
    cache.set(bookId, job);
  }
  return job;
}

export function useTrailer(bookId: string, enabled: boolean): { trailer: TrailerData | null; failed: boolean } {
  const [state, setState] = useState<{ id: string; trailer: TrailerData | null; failed: boolean } | null>(null);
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

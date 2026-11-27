"use client";

import { useCallback, useEffect, useState } from "react";

export interface Social {
  likes: number;
  comments: number;
  liked: boolean;
}

/** Counts and like state for a book. Loads when `enabled`, so off-screen cards cost nothing. */
export function useBookSocial(bookId: string, enabled: boolean) {
  const [social, setSocial] = useState<Social | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch(`/api/books/${encodeURIComponent(bookId)}/social`)
      .then((r) => (r.ok ? (r.json() as Promise<Social>) : null))
      .then((data) => !cancelled && data && setSocial(data))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [bookId, enabled]);

  /** Updates the screen at once, then confirms with the server (and undoes it on failure). */
  const toggleLike = useCallback(async () => {
    if (!social) return;
    const liked = !social.liked;
    const previous = social;
    setSocial({ ...social, liked, likes: Math.max(0, social.likes + (liked ? 1 : -1)) });
    try {
      const response = await fetch(`/api/books/${encodeURIComponent(bookId)}/social`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ liked }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setSocial((await response.json()) as Social);
    } catch {
      setSocial(previous);
    }
  }, [bookId, social]);

  const addedComment = useCallback(() => setSocial((s) => (s ? { ...s, comments: s.comments + 1 } : s)), []);

  return { social, toggleLike, addedComment };
}

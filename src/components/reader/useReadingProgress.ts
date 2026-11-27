"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveProgress } from "@/lib/reading/progress";
import type { BlockPosition } from "@/lib/reading/position";

const SAVE_DELAY_MS = 600;

/**
 * The reader's current place, saved in the browser once they pause on it, so a quick
 * scroll through many paragraphs writes only the last one.
 */
export function useReadingProgress(bookId: string, book: { title: string; author: string }) {
  const [current, setCurrent] = useState<BlockPosition>({ chapter: 0, block: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { title, author } = book;

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onPosition = useCallback(
    (position: BlockPosition) => {
      setCurrent(position);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => saveProgress(bookId, position, { title, author }), SAVE_DELAY_MS);
    },
    [bookId, title, author],
  );

  return { current, onPosition };
}

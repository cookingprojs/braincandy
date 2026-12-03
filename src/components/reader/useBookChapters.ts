"use client";

import { useCallback, useRef, useState } from "react";
import type { Chapter } from "@/lib/content/types";
import { isOwnBook, ownChapter } from "@/lib/library/own-books";
import { chapterUrl, prefetchChapter } from "@/lib/reading/prefetch";

export interface ContentsEntry {
  index: number;
  title: string;
}

interface ChapterResponse {
  chapter: Chapter;
  contents: ContentsEntry[];
  /** Where a new reader starts: the first chapter after any title page or contents list. */
  startIndex: number;
}

export type LoadState = "idle" | "loading" | "error";

/**
 * Loads chapters of one book on demand and keeps the ones already loaded. The chapter
 * after the newest loaded one is prefetched, so continuing to read never waits.
 */
export function useBookChapters(bookId: string) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [contents, setContents] = useState<ContentsEntry[]>([]);
  const [state, setState] = useState<LoadState>("idle");
  const [storyStart, setStoryStart] = useState(0);
  const pending = useRef(new Set<number>());

  const fetchChapter = useCallback(
    async (index: number): Promise<ChapterResponse | null> => {
      if (pending.current.has(index)) return null;
      pending.current.add(index);
      setState("loading");
      try {
        // The reader's own books come from this device; catalog books from the server.
        let data: ChapterResponse;
        if (isOwnBook(bookId)) {
          const own = await ownChapter(bookId, index);
          if (!own) throw new Error("missing");
          data = own;
        } else {
          const response = await fetch(chapterUrl(bookId, index));
          if (!response.ok) throw new Error(String(response.status));
          data = (await response.json()) as ChapterResponse;
        }
        setContents(data.contents);
        setStoryStart(data.startIndex);
        setState("idle");
        if (index + 1 < data.contents.length && !isOwnBook(bookId)) prefetchChapter(bookId, index + 1);
        return data;
      } catch {
        setState("error");
        return null;
      } finally {
        pending.current.delete(index);
      }
    },
    [bookId],
  );

  /** Replaces what is shown with the given chapter, for opening a book or jumping. */
  const openAt = useCallback(
    async (index: number) => {
      const data = await fetchChapter(index);
      if (data) setChapters([data.chapter]);
      return data !== null;
    },
    [fetchChapter],
  );

  /** Opens a book for a new reader at its first story chapter. */
  const openAtStart = useCallback(async () => {
    const data = await fetchChapter(0);
    if (!data) return false;
    if (data.startIndex === 0) {
      setChapters([data.chapter]);
      return true;
    }
    return openAt(data.startIndex);
  }, [fetchChapter, openAt]);

  /** Adds the chapter after the last one shown. */
  const appendNext = useCallback(async () => {
    const last = chapters.at(-1);
    if (!last || (contents.length > 0 && last.index + 1 >= contents.length)) return;
    const data = await fetchChapter(last.index + 1);
    if (data)
      setChapters((current) =>
        current.some((c) => c.index === data.chapter.index) ? current : [...current, data.chapter],
      );
  }, [chapters, contents.length, fetchChapter]);

  const finished = contents.length > 0 && chapters.at(-1)?.index === contents.length - 1;
  return { chapters, contents, state, storyStart, openAt, openAtStart, appendNext, finished };
}

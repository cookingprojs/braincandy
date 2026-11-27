"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import type { Chapter } from "@/lib/content/types";
import { splitSentences } from "@/lib/content/parse/sentences";
import { clampPace, PACE, sentenceDurationMs } from "@/lib/reading/pace";
import type { ReaderViewHandle, SentencePosition } from "./readerView";

const PACE_KEY = "braincandy:pace";

function savedPace(): number {
  try {
    return clampPace(Number(window.localStorage.getItem(PACE_KEY)) || PACE.default);
  } catch {
    return PACE.default;
  }
}

/** The next readable sentence after this one, or null at the end of what is loaded. */
function nextPosition(chapters: Chapter[], at: SentencePosition): SentencePosition | null {
  const chapterIdx = chapters.findIndex((c) => c.index === at.chapter);
  for (let c = Math.max(0, chapterIdx); c < chapters.length; c++) {
    const chapter = chapters[c]!;
    const startBlock = c === chapterIdx ? at.block : 0;
    for (let b = startBlock; b < chapter.blocks.length; b++) {
      const block = chapter.blocks[b]!;
      if (block.kind !== "paragraph") continue;
      const count = splitSentences(block.text).length;
      const startSentence = c === chapterIdx && b === at.block ? at.sentence + 1 : 0;
      if (startSentence < count) return { chapter: chapter.index, block: block.index, sentence: startSentence };
    }
  }
  return null;
}

function sentenceAt(chapters: Chapter[], at: SentencePosition): string {
  const block = chapters.find((c) => c.index === at.chapter)?.blocks[at.block];
  return block ? (splitSentences(block.text)[at.sentence] ?? "") : "";
}

/**
 * Follow-along reading: the current sentence is highlighted and moves on at the reader's
 * pace, and the reading view (scroll or pages) keeps it in view. Moving by hand calls
 * `interrupt`, which pauses; playing again picks up from what the reader sees.
 */
export function useFollowAlong(chapters: Chapter[], view: RefObject<ReaderViewHandle | null>, finished: boolean) {
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<SentencePosition | null>(null);
  const [pace, setPaceState] = useState<number>(PACE.default);

  const fromView = useCallback((): SentencePosition | null => {
    const top = view.current?.topBlock();
    return top ? nextPosition(chapters, { ...top, sentence: -1 }) : null;
  }, [chapters, view]);

  const setPace = useCallback((wpm: number) => {
    const next = clampPace(wpm);
    setPaceState(next);
    try {
      window.localStorage.setItem(PACE_KEY, String(next));
    } catch {
      // Storage can be unavailable; the pace then lasts for this visit only.
    }
  }, []);

  const start = useCallback(() => {
    setPaceState(savedPace());
    setPosition((p) => p ?? fromView());
    setActive(true);
    setPlaying(true);
  }, [fromView]);

  const stop = useCallback(() => {
    setActive(false);
    setPlaying(false);
    setPosition(null);
  }, []);

  const play = useCallback(() => {
    setPosition((p) => p ?? fromView());
    setPlaying(true);
  }, [fromView]);
  const pause = useCallback(() => setPlaying(false), []);

  /** The reader moved by hand: pause, and start from their new place next time. */
  const interrupt = useCallback(() => {
    setPlaying(false);
    setPosition(null);
  }, []);

  // Advance one sentence at a time while playing. At the end of what is shown, ask the view
  // for the next chapter (this effect runs again when it arrives) unless the book has ended.
  useEffect(() => {
    if (!playing || !position) return;
    const timer = setTimeout(
      () => {
        const next = nextPosition(chapters, position);
        if (next) setPosition(next);
        else if (finished) setPlaying(false);
        else view.current?.showMore();
      },
      sentenceDurationMs(sentenceAt(chapters, position), pace),
    );
    return () => clearTimeout(timer);
  }, [playing, position, pace, chapters, finished, view]);

  // Keep the highlighted sentence in view.
  useEffect(() => {
    if (active && position) view.current?.reveal(position);
  }, [active, position, view]);

  return { active, playing, position, pace, start, stop, play, pause, interrupt, setPace };
}

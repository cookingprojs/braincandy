"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Chapter } from "@/lib/content/types";
import { splitSentences } from "@/lib/content/parse/sentences";
import { clampPace, PACE, sentenceDurationMs } from "@/lib/reading/pace";

export interface ReadingPosition {
  chapter: number;
  block: number;
  sentence: number;
}

const PACE_KEY = "braincandy:pace";
/** The highlighted sentence is kept this far down the screen while following along. */
const FOCUS_LINE = 0.38;
/** Keys that scroll the page; pressing one counts as scrolling by hand. */
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

function savedPace(): number {
  try {
    return clampPace(Number(window.localStorage.getItem(PACE_KEY)) || PACE.default);
  } catch {
    return PACE.default;
  }
}

/** The next readable position after this one, or null at the end of what is loaded. */
function nextPosition(chapters: Chapter[], at: ReadingPosition): ReadingPosition | null {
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

function sentenceAt(chapters: Chapter[], at: ReadingPosition): string {
  const block = chapters.find((c) => c.index === at.chapter)?.blocks[at.block];
  return block ? (splitSentences(block.text)[at.sentence] ?? "") : "";
}

/**
 * Follow-along reading: the current sentence is highlighted and moves on at the reader's
 * pace, and the page scrolls gently to keep it in view. Scrolling by hand pauses it, and
 * playing again picks up where the reader scrolled to.
 *
 * `topBlock` returns the block at the top of the screen; following starts from the first
 * sentence of the first paragraph there.
 */
export function useFollowAlong(
  chapters: Chapter[],
  topBlock: () => { chapter: number; block: number },
  finished: boolean,
) {
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<ReadingPosition | null>(null);
  const [pace, setPaceState] = useState<number>(PACE.default);
  const autoScrolling = useRef(false);

  const fromTop = useCallback((): ReadingPosition | null => {
    const top = topBlock();
    return nextPosition(chapters, { ...top, sentence: -1 });
  }, [chapters, topBlock]);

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
    setPosition((p) => p ?? fromTop());
    setActive(true);
    setPlaying(true);
  }, [fromTop]);

  const stop = useCallback(() => {
    setActive(false);
    setPlaying(false);
    setPosition(null);
  }, []);

  const play = useCallback(() => {
    setPosition((p) => p ?? fromTop());
    setPlaying(true);
  }, [fromTop]);
  const pause = useCallback(() => setPlaying(false), []);

  // Advance one sentence at a time while playing. At the end of what is loaded, wait for
  // the next chapter (this effect runs again when it arrives) unless the book has ended.
  useEffect(() => {
    if (!playing || !position) return;
    const timer = setTimeout(
      () => {
        const next = nextPosition(chapters, position);
        if (next) setPosition(next);
        else if (finished) setPlaying(false);
      },
      sentenceDurationMs(sentenceAt(chapters, position), pace),
    );
    return () => clearTimeout(timer);
  }, [playing, position, pace, chapters, finished]);

  // Keep the highlighted sentence in view.
  useEffect(() => {
    if (!active || !position) return;
    const el = document.getElementById(`b-${position.chapter}-${position.block}-s${position.sentence}`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const target = window.innerHeight * FOCUS_LINE;
    if (Math.abs(rect.top - target) < window.innerHeight * 0.15) return;
    autoScrolling.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: rect.top - target, behavior: reduce ? "auto" : "smooth" });
    const release = setTimeout(() => (autoScrolling.current = false), 700);
    return () => clearTimeout(release);
  }, [active, position]);

  // Scrolling by hand pauses following. Playing again starts from wherever the reader
  // scrolled to.
  useEffect(() => {
    if (!active) return;
    const onManual = () => {
      if (autoScrolling.current) return;
      setPlaying(false);
      setPosition(null);
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("button, select, input, textarea")) return;
      if (SCROLL_KEYS.has(e.key)) onManual();
    };
    window.addEventListener("wheel", onManual, { passive: true });
    window.addEventListener("touchmove", onManual, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onManual);
      window.removeEventListener("touchmove", onManual);
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return { active, playing, position, pace, start, stop, play, pause, setPace };
}

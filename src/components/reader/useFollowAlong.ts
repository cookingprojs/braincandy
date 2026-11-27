"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import type { Chapter } from "@/lib/content/types";
import { sentenceDurationMs } from "@/lib/reading/pace";
import { firstSentenceFrom, nextSentence, sentenceAt, type SentencePosition } from "@/lib/reading/position";
import { updateSettings, useReaderSettings } from "@/lib/reading/settings";
import type { ReaderViewHandle } from "./readerView";
import { useTicker } from "./useTicker";

/**
 * Follow-along reading: the current sentence is highlighted and moves on at the reader's
 * pace, and the reading view (scroll or pages) keeps it in view. Moving by hand calls
 * `interrupt`, which pauses; playing again picks up from what the reader sees.
 */
export function useFollowAlong(chapters: Chapter[], view: RefObject<ReaderViewHandle | null>, finished: boolean) {
  const { pace } = useReaderSettings();
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<SentencePosition | null>(null);

  const fromView = useCallback((): SentencePosition | null => {
    const top = view.current?.topBlock();
    return top ? firstSentenceFrom(chapters, top) : null;
  }, [chapters, view]);

  const play = useCallback(() => {
    setPosition((p) => p ?? fromView());
    setPlaying(true);
  }, [fromView]);

  const start = useCallback(() => {
    setActive(true);
    play();
  }, [play]);

  const stop = useCallback(() => {
    setActive(false);
    setPlaying(false);
    setPosition(null);
  }, []);

  const pause = useCallback(() => setPlaying(false), []);
  const setPace = useCallback((wpm: number) => updateSettings({ pace: wpm }), []);

  /** The reader moved by hand: pause, and start from their new place next time. */
  const interrupt = useCallback(() => {
    setPlaying(false);
    setPosition(null);
  }, []);

  // Move on one sentence at a time. At the end of what is shown, ask the view for the next
  // chapter (the ticker runs again when it arrives) unless the book has ended.
  const delay = position ? sentenceDurationMs(sentenceAt(chapters, position), pace) : 0;
  // The key changes when the position moves or a chapter loads, which restarts the wait.
  const key = `${position?.chapter}:${position?.block}:${position?.sentence}|${chapters.map((c) => c.index).join(",")}`;
  useTicker(playing && position !== null, delay, key, () => {
    const next = position && nextSentence(chapters, position);
    if (next) setPosition(next);
    else if (finished) setPlaying(false);
    else view.current?.showMore();
  });

  // Keep the highlighted sentence in view.
  useEffect(() => {
    if (active && position) view.current?.reveal(position);
  }, [active, position, view]);

  return { active, playing, position, pace, start, stop, play, pause, interrupt, setPace };
}

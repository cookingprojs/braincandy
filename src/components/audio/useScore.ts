"use client";

import type { BookCharacter } from "@/lib/scene/character";
import { useEffect, useMemo, useRef } from "react";
import type { Chapter } from "@/lib/content/types";
import { pickMusic, type Track } from "@/lib/audio/library";
import { scoreChapter, segmentAt, type Cue } from "@/lib/audio/score";
import type { BlockPosition } from "@/lib/reading/position";
import type { ChapterScenes } from "@/lib/scene/chapter-scenes";
import type { Sting } from "./cues";

/**
 * The score at the reader's place: the music for the current passage (or a deliberate
 * silence), the emotional cue where the mood turns, and the closing score at the end of the
 * book. Cues play only when reading moves forward into a new passage, never on a jump back.
 */
export function useScore({
  chapters,
  scenes,
  current,
  lastChapter,
  cue,
  character,
  kids = false,
}: {
  chapters: Chapter[];
  scenes: ChapterScenes;
  current: BlockPosition;
  /** Index of the book's last chapter, or -1 while the contents are loading. */
  lastChapter: number;
  cue(sting: Sting): void;
  /** What kind of book this is, so the music fits it. */
  character: BookCharacter;
  /** A children's book plays the kids' set. */
  kids?: boolean;
}): { music: Track | null } {
  const scores = useMemo(() => {
    const map = new Map<number, ReturnType<typeof scoreChapter>>();
    for (const chapter of chapters)
      map.set(chapter.index, scoreChapter(scenes.get(chapter.index) ?? [], chapter.blocks, character));
    return map;
  }, [chapters, scenes, character]);

  const segment = segmentAt(scores.get(current.chapter) ?? [], current.block);
  const mood = segment?.mood ?? null;
  const music = useMemo(() => (mood ? pickMusic(mood, current.chapter, kids) : null), [mood, current.chapter, kids]);

  // A cue when reading moves forward into a passage that turns the mood.
  const last = useRef<{ chapter: number; from: number } | null>(null);
  const segmentFrom = segment?.from ?? -1;
  const segmentCue: Cue | null = segment?.cue ?? null;
  useEffect(() => {
    if (segmentFrom < 0) return;
    const previous = last.current;
    last.current = { chapter: current.chapter, from: segmentFrom };
    if (!previous || !segmentCue) return;
    const forward =
      current.chapter === previous.chapter ? segmentFrom > previous.from : current.chapter === previous.chapter + 1;
    if (forward) cue(segmentCue);
  }, [current.chapter, segmentFrom, segmentCue, cue]);

  // The closing score, once, when the reader reaches the last lines of the book.
  const closed = useRef(false);
  const lastBlocks = chapters.find((c) => c.index === lastChapter)?.blocks.length ?? 0;
  const atBookEnd =
    lastChapter >= 0 && current.chapter === lastChapter && lastBlocks > 0 && current.block >= lastBlocks - 2;
  useEffect(() => {
    if (!atBookEnd || closed.current) return;
    closed.current = true;
    cue("closing");
  }, [atBookEnd, cue]);

  return { music };
}

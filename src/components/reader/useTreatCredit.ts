"use client";

import { useEffect, useRef, useState } from "react";
import type { Chapter } from "@/lib/content/types";
import type { BlockPosition } from "@/lib/reading/position";
import {
  creditReading,
  markFinished,
  milestoneProgress,
  readTreats,
  treatsFor,
  writeTreats,
  type Milestone,
} from "@/lib/reading/treats";

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Words in the blocks from `from` up to `to`, or null when a chapter in between is not loaded. */
function wordsBetween(chapters: Chapter[], from: BlockPosition, to: BlockPosition): number | null {
  let total = 0;
  for (let c = from.chapter; c <= to.chapter; c++) {
    const chapter = chapters.find((x) => x.index === c);
    if (!chapter) return null;
    const start = c === from.chapter ? from.block : 0;
    const end = c === to.chapter ? to.block : chapter.blocks.length;
    for (let b = start; b < end; b++) total += words(chapter.blocks[b]?.text ?? "");
  }
  return total;
}

/** How long a reached milestone stays on screen. */
const MILESTONE_MS = 4500;

/**
 * Credits Trick or Treat treats as the reader moves through the book, in any mode, and
 * marks the book finished at its end. Returns a milestone the reader just reached, shown
 * briefly and quietly.
 */
export function useTreatCredit(
  book: { id: string; title: string; author: string },
  chapters: Chapter[],
  current: BlockPosition,
  chapterCount: number,
) {
  const [milestone, setMilestone] = useState<Milestone | null>(null);
  // Kept outside the effect, so moving on while the note shows does not cancel its fade.
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    },
    [],
  );
  const chaptersRef = useRef(chapters);
  useEffect(() => {
    chaptersRef.current = chapters;
  });
  const { id, title, author } = book;

  useEffect(() => {
    if (chaptersRef.current.length === 0) return;
    const before = readTreats();
    let next = creditReading(before, { id, title, author }, current, (from, to) =>
      wordsBetween(chaptersRef.current, from, to),
    );
    // The end of the last chapter finishes the book.
    const last = chaptersRef.current.find((c) => c.index === chapterCount - 1);
    if (last && current.chapter === last.index && current.block >= last.blocks.length - 3)
      next = markFinished(next, id);
    if (next === before) return;
    writeTreats(next);
    const was = milestoneProgress(treatsFor(before.words)).reached.length;
    const now = milestoneProgress(treatsFor(next.words)).reached;
    if (now.length > was) {
      setMilestone(now.at(-1)!);
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setMilestone(null), MILESTONE_MS);
    }
  }, [id, title, author, current, chapterCount]);

  return milestone;
}

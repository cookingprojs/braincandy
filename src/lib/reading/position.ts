import type { Chapter } from "@/lib/content/types";
import { sentencesOf } from "@/lib/content/parse/sentences";

/**
 * The reading position: one place in the book that every reading feature shares. Scroll,
 * pages, and Perform show it; follow-along and narration move it; the scene engine reads it.
 */
export interface BlockPosition {
  chapter: number;
  block: number;
}

/** A sentence inside a block, for highlighting and timing. */
export interface SentencePosition extends BlockPosition {
  sentence: number;
}

/**
 * The next sentence after `at` among the loaded chapters, or null at the end of what is
 * loaded. Passing `sentence: -1` gives the first sentence of the block (or of the next
 * paragraph when the block is a heading or a break).
 */
export function nextSentence(chapters: Chapter[], at: SentencePosition): SentencePosition | null {
  const chapterIdx = chapters.findIndex((c) => c.index === at.chapter);
  // A position in a chapter that is no longer loaded continues at the first loaded one.
  for (let c = Math.max(0, chapterIdx); c < chapters.length; c++) {
    const chapter = chapters[c]!;
    const sameChapter = c === chapterIdx;
    for (let b = sameChapter ? at.block : 0; b < chapter.blocks.length; b++) {
      const block = chapter.blocks[b]!;
      if (block.kind !== "paragraph") continue;
      const first = sameChapter && b === at.block ? at.sentence + 1 : 0;
      if (first < sentencesOf(block.text).length)
        return { chapter: chapter.index, block: block.index, sentence: first };
    }
  }
  return null;
}

/** The first sentence at or after a block. */
export function firstSentenceFrom(chapters: Chapter[], place: BlockPosition): SentencePosition | null {
  return nextSentence(chapters, { ...place, sentence: -1 });
}

/** The words of the sentence at a position, or "" when it is not loaded. */
export function sentenceAt(chapters: Chapter[], at: SentencePosition): string {
  const block = chapters.find((c) => c.index === at.chapter)?.blocks[at.block];
  return block ? (sentencesOf(block.text)[at.sentence] ?? "") : "";
}

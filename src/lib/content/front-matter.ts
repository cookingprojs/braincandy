import type { Chapter } from "./types";
import { countWords } from "./parse/blocks";

/** Front matter longer than this is probably a real prologue and is not skipped. */
const MAX_FRONT_MATTER_WORDS = 400;
const FRONT_MATTER_TITLE = /^(opening|contents|table of contents|preface|title page)$/i;

/**
 * The chapter a new reader should start at. Title pages and contents lists are skipped,
 * because the reader's own chapter menu replaces them. They stay readable from the menu,
 * so no text is removed.
 */
export function firstStoryChapter(chapters: ReadonlyArray<Pick<Chapter, "title" | "blocks">>): number {
  const first = chapters[0];
  if (!first || chapters.length < 2) return 0;
  const isFrontMatter =
    FRONT_MATTER_TITLE.test(first.title.trim()) &&
    (countWords(first.blocks) <= MAX_FRONT_MATTER_WORDS ||
      first.blocks.some((b) => /^contents\.?$/i.test(b.text.trim())));
  return isFrontMatter ? 1 : 0;
}

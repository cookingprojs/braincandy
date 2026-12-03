import type { Chapter } from "@/lib/content/types";
import { SIGNALS } from "./lexicon";

/**
 * What kind of book this is, read from its own words, so the stage, sound, and music fit it.
 * Pure and explainable: two measures over the first few thousand words.
 *
 * - Expository (self-help, essays, guides): the text talks to "you" often and has little
 *   dialogue. It gets a calm study, quiet room sound, and calm music, never a dark scene,
 *   whatever single words like "fear" or "night" appear.
 * - Dark (horror, ghost stories, gothic): dread words are dense. Only dark books fall back to
 *   the mystery score when a passage names no mood; others fall back to calm music.
 */
export interface BookCharacter {
  expository: boolean;
  dark: boolean;
}

const SAMPLE_WORDS = 6_000;
/** "you" and "your" per 1,000 words above which a book reads as talking to the reader. */
const EXPOSITORY_YOU = 12;
/** Quoted speech marks per 1,000 words below which there is little dialogue. */
const LITTLE_DIALOGUE = 6;
/** Dread words per 1,000 words from which a book counts as dark. */
const DARK_DREAD = 2.5;

const DREAD = new Set(SIGNALS.find((s) => s.id === "dread")?.terms ?? []);

export const NEUTRAL_CHARACTER: BookCharacter = { expository: false, dark: false };

export function bookCharacter(chapters: Chapter[]): BookCharacter {
  let words = 0;
  let you = 0;
  let quotes = 0;
  let dread = 0;
  outer: for (const chapter of chapters) {
    for (const block of chapter.blocks) {
      if (block.kind !== "paragraph") continue;
      const tokens = block.text.toLowerCase().match(/[a-z']+/g) ?? [];
      for (const t of tokens) {
        if (t === "you" || t === "your" || t === "yourself") you++;
        if (DREAD.has(t)) dread++;
      }
      quotes += (block.text.match(/["“”]/g) ?? []).length;
      words += tokens.length;
      if (words >= SAMPLE_WORDS) break outer;
    }
  }
  if (words < 200) return NEUTRAL_CHARACTER;
  const per1000 = (n: number) => (n * 1000) / words;
  const expository = per1000(you) >= EXPOSITORY_YOU && per1000(quotes) < LITTLE_DIALOGUE;
  // A book that talks to the reader about fear is not a ghost story.
  return { expository, dark: !expository && per1000(dread) >= DARK_DREAD };
}

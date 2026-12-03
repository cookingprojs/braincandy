import type { Chapter } from "@/lib/content/types";
import { sentencesOf } from "@/lib/content/parse/sentences";
import type { BlockPosition } from "@/lib/reading/position";

/**
 * Passages for Perform mode: the pieces of the book shown on the stage one at a time.
 * A passage is a heading, a paragraph, part of a long paragraph (whole sentences), or a run
 * of short paragraphs (for example quick lines of dialogue). The words are never changed;
 * a passage only says which sentences of which blocks are on screen together.
 */
export interface PassagePart {
  block: number;
  /** First and last sentence of the block in this passage, inclusive. */
  first: number;
  last: number;
}

export interface Passage {
  chapter: number;
  kind: "heading" | "text";
  parts: PassagePart[];
  words: number;
}

/**
 * A long paragraph is shown in pieces of about this many words, always at sentence ends.
 * Candy passes a smaller limit when the screen holds fewer words, so a passage never needs
 * scrolling.
 */
export const MAX_PASSAGE_WORDS = 60;

interface Limits {
  max: number;
  /** Short paragraphs are shown together while they stay under this many words. */
  group: number;
  /** A paragraph shorter than this can join its neighbours. */
  short: number;
}

function limitsFor(maxWords: number): Limits {
  return { max: maxWords, group: Math.round(maxWords * 0.75), short: Math.min(25, Math.round(maxWords * 0.45)) };
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Splits one paragraph into parts of whole sentences, each about MAX_PASSAGE_WORDS or less. */
function paragraphParts(block: number, text: string, limit: number): Array<{ part: PassagePart; words: number }> {
  const out: Array<{ part: PassagePart; words: number }> = [];
  let start = 0;
  let words = 0;
  sentencesOf(text).forEach((sentence, i) => {
    const n = countWords(sentence);
    if (words > 0 && words + n > limit) {
      out.push({ part: { block, first: start, last: i - 1 }, words });
      start = i;
      words = 0;
    }
    words += n;
  });
  const count = sentencesOf(text).length;
  if (count > start) out.push({ part: { block, first: start, last: count - 1 }, words });
  return out;
}

/** The passages of a chapter in reading order. Scene breaks end a passage. */
export function chapterPassages(chapter: Chapter, maxWords = MAX_PASSAGE_WORDS): Passage[] {
  const limits = limitsFor(maxWords);
  const passages: Passage[] = [];
  // A run of short whole paragraphs that may still grow.
  let open: Passage | null = null;
  const close = () => {
    if (open) passages.push(open);
    open = null;
  };

  for (const block of chapter.blocks) {
    if (block.kind === "break") {
      close();
      continue;
    }
    if (block.kind === "heading") {
      close();
      const count = sentencesOf(block.text).length;
      passages.push({
        chapter: chapter.index,
        kind: "heading",
        parts: [{ block: block.index, first: 0, last: count - 1 }],
        words: countWords(block.text),
      });
      continue;
    }
    const pieces = paragraphParts(block.index, block.text, limits.max);
    const whole = pieces.length === 1 ? pieces[0]! : null;
    if (whole && whole.words < limits.short) {
      const current: Passage | null = open;
      if (current && current.words + whole.words <= limits.group) {
        current.parts.push(whole.part);
        current.words += whole.words;
      } else {
        close();
        open = { chapter: chapter.index, kind: "text", parts: [whole.part], words: whole.words };
      }
      continue;
    }
    close();
    for (const piece of pieces)
      passages.push({ chapter: chapter.index, kind: "text", parts: [piece.part], words: piece.words });
  }
  close();
  return passages;
}

/** The passages of all loaded chapters, in reading order. */
export function bookPassages(chapters: Chapter[], maxWords = MAX_PASSAGE_WORDS): Passage[] {
  return [...chapters].sort((a, b) => a.index - b.index).flatMap((c) => chapterPassages(c, maxWords));
}

/** The sentences a passage shows, in order, for narration. */
export function passageSentences(passage: Passage, chapter: Chapter): string[] {
  return passage.parts.flatMap((part) => {
    const block = chapter.blocks[part.block];
    return block ? sentencesOf(block.text).slice(part.first, part.last + 1) : [];
  });
}

/** The words a passage shows, joined, for scene analysis. */
export function passageText(passage: Passage, chapter: Chapter): string {
  return passage.parts
    .map((part) => {
      const block = chapter.blocks[part.block];
      return block
        ? sentencesOf(block.text)
            .slice(part.first, part.last + 1)
            .join("")
        : "";
    })
    .join(" ");
}

/** Where a passage starts, for saving the reading position. */
export function passageStart(passage: Passage): BlockPosition & { sentence: number } {
  const first = passage.parts[0]!;
  return { chapter: passage.chapter, block: first.block, sentence: first.first };
}

/**
 * The passage that shows a place: the one containing that block (and sentence, when given),
 * or the next one after it. Returns -1 when the place is past every loaded passage.
 */
export function passageIndexAt(passages: Passage[], place: BlockPosition & { sentence?: number }): number {
  const sentence = place.sentence ?? 0;
  return passages.findIndex(
    (p) =>
      p.chapter > place.chapter ||
      (p.chapter === place.chapter &&
        p.parts.some((part) => part.block > place.block || (part.block === place.block && part.last >= sentence))),
  );
}

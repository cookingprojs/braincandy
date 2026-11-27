import { normalizeLineEndings } from "../text";
import type { BlockKind } from "../types";

export interface RawBlock {
  kind: BlockKind;
  text: string;
}

const NUMBER_WORDS = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
  "twenty",
  "first",
  "second",
  "third",
  "fourth",
  "fifth",
  "sixth",
  "seventh",
  "eighth",
  "ninth",
  "tenth",
  "last",
].join("|");

/**
 * "Chapter IV", "CHAPTER 12. The Storm", "Letter the First", "Stave One".
 * The keyword must be followed by a numeral or a number word, so a sentence such as
 * "Part of the road was flooded." is not mistaken for a heading.
 */
const KEYWORD_HEADING = new RegExp(
  `^(?:chapter|book|part|letter|stave|volume|canto|section)\\s+(?:[ivxlcdm]+|\\d+|(?:the\\s+)?(?:${NUMBER_WORDS}))\\b[.:]?(?:\\s+[^.!?]*[.!?]?)?$`,
  "i",
);
/**
 * A bare numeral on its own line: "IV", "XII.", "3.". Roman numerals must be capitals.
 * Arabic numbers need a period, because a lone number in a scanned page is usually a
 * page or footnote number.
 */
const NUMERAL_HEADING = /^(?:[IVXLCDM]{1,7}\.?|\d{1,3}\.)$/;
const SCENE_BREAK = /^(?:[*\u2022·~\-_=#]\s*){3,}$/;
const MAX_HEADING_LENGTH = 80;

/** Normalizes line endings, tabs, and non-breaking spaces. Words are not changed. */
export function normalizeText(raw: string): string {
  return normalizeLineEndings(raw)
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, " ");
}

/**
 * Joins the hard-wrapped lines of one paragraph into a single line. A line ending in a
 * hyphen before a lowercase word is joined without a space and the hyphen is kept, as
 * printed ("well-" + "known" gives "well-known"). No word is invented or removed.
 */
function joinLines(lines: string[]): string {
  let out = "";
  for (const line of lines.map((l) => l.trim()).filter(Boolean)) {
    if (!out) out = line;
    else if (/\p{L}-$/u.test(out) && /^\p{Ll}/u.test(line)) out += line;
    else out += ` ${line}`;
  }
  return out.replace(/ {2,}/g, " ");
}

function classify(text: string, lineCount: number): BlockKind {
  if (SCENE_BREAK.test(text)) return "break";
  const shortEnough = lineCount <= 2 && text.length <= MAX_HEADING_LENGTH;
  return shortEnough && (KEYWORD_HEADING.test(text) || NUMERAL_HEADING.test(text)) ? "heading" : "paragraph";
}

/** Splits plain text into paragraph, heading, and scene-break blocks. */
export function splitBlocks(raw: string): RawBlock[] {
  const blocks: RawBlock[] = [];
  for (const paragraph of normalizeText(raw).split(/\n\s*\n/)) {
    const lines = paragraph.split("\n").filter((line) => line.trim().length > 0);
    if (lines.length === 0) continue;
    const text = joinLines(lines);
    blocks.push({ kind: classify(text, lines.length), text });
  }
  return blocks;
}

export function countWords(items: ReadonlyArray<{ text: string }>): number {
  return items.reduce((sum, item) => sum + (item.text.match(/\S+/g)?.length ?? 0), 0);
}

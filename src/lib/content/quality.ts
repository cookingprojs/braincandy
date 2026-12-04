import type { Chapter } from "./types";
import { countWords } from "./parse/blocks";
import { encodingErrorsPerThousand } from "./parse/furniture";

export interface QualityReport {
  ok: boolean;
  reasons: string[];
  wordCount: number;
}

const MIN_WORDS = 2_000;
/** Share of words that must look like normal words (letters, optional apostrophe or hyphen). */
const MIN_CLEAN_WORD_SHARE = 0.85;
/** Share of words that must be common English function words. Normal English prose is about 0.4. */
const MIN_ENGLISH_SHARE = 0.18;
/** Words with broken characters allowed per 1,000 (a stray one in a long book is tolerated). */
const MAX_ENCODING_ERRORS = 2;
const ENGLISH_WORDS = new Set(
  "the of and to a in that it was he i his is with as for had you her she not but at on be my by which this have from they all were so me we him one said there an or been would no when what".split(
    " ",
  ),
);
const NAME_STOPWORDS = new Set("the a an of and or in on to by with for from".split(" "));
const TITLE_WINDOW = 4_000;
const SAMPLE_BLOCKS = 150;
const SAMPLE_WORDS = 3_000;
const MIN_SAMPLE_WORDS = 200;

function tokens(text: string): string[] {
  return text.toLowerCase().match(/\S+/g) ?? [];
}

function stripPunctuation(word: string): string {
  return word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
}

/** Distinctive words of a title or name, for example "Dracula" from "The Dracula". */
export function significantWords(text: string): string[] {
  return tokens(text.split(/[;:(]/)[0] ?? text)
    .map(stripPunctuation)
    .filter((w) => w.length > 2 && !NAME_STOPWORDS.has(w));
}

function containsWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}])${escaped}(?:$|[^\\p{L}])`, "u").test(text);
}

/** Samples from the start, middle, and end, so a scan that turns to noise later is caught. */
function samples(blocks: ReadonlyArray<{ text: string }>): string[][] {
  const starts = new Set([0, Math.floor(blocks.length / 2), Math.max(0, blocks.length - SAMPLE_BLOCKS)]);
  return [...starts].map((start) =>
    tokens(
      blocks
        .slice(start, start + SAMPLE_BLOCKS)
        .map((b) => b.text)
        .join(" "),
    ).slice(0, SAMPLE_WORDS),
  );
}

function readabilityProblem(sample: string[]): string | null {
  const clean = sample.filter((w) => /^[\p{L}'’-]+$/u.test(stripPunctuation(w) || "#")).length / sample.length;
  if (clean < MIN_CLEAN_WORD_SHARE) return `text looks garbled (${Math.round(clean * 100)}% clean words)`;
  // Text decoded with the wrong character set ("Ã©", "â€™") is unreadable for readers and voices.
  if (encodingErrorsPerThousand(sample) > MAX_ENCODING_ERRORS) return "text has broken characters";
  const english = sample.filter((w) => ENGLISH_WORDS.has(stripPunctuation(w))).length / sample.length;
  if (english < MIN_ENGLISH_SHARE) return "text does not look like English prose";
  return null;
}

function titleProblem(blocks: ReadonlyArray<{ text: string }>, title: string, author: string): string | null {
  const opening = blocks
    .map((b) => b.text)
    .join(" ")
    .slice(0, TITLE_WINDOW)
    .toLowerCase();
  const titleWords = significantWords(title);
  const surname = significantWords(author).at(-1);
  const expected = titleWords.length > 0 ? titleWords : surname ? [surname] : [];
  if (expected.length === 0) return "no title or author words to confirm the text belongs to this book";
  const found = expected.filter((w) => containsWord(opening, w)).length;
  return found < Math.ceil(expected.length / 2) ? "opening text does not mention the title" : null;
}

/**
 * Checks that fetched text is real, readable content for the book it claims to be.
 * Catches empty files, scans with broken OCR anywhere in the book, wrong-language text,
 * and (when `requireTitleMatch` is set) files attached to the wrong catalog record.
 * When a title has no distinctive words, the author's surname is used instead.
 */
export function checkQuality(
  chapters: Chapter[],
  title: string,
  options: { requireTitleMatch: boolean; author?: string },
): QualityReport {
  const reasons: string[] = [];
  const blocks = chapters.flatMap((c) => c.blocks);
  const wordCount = countWords(blocks);
  if (wordCount < MIN_WORDS) reasons.push(`too short (${wordCount} words)`);

  for (const sample of samples(blocks)) {
    if (sample.length < MIN_SAMPLE_WORDS) continue;
    const problem = readabilityProblem(sample);
    if (problem) {
      reasons.push(problem);
      break;
    }
  }

  if (options.requireTitleMatch) {
    const problem = titleProblem(blocks, title, options.author ?? "");
    if (problem) reasons.push(problem);
  }

  return { ok: reasons.length === 0, reasons, wordCount };
}

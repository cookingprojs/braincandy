import type { Chapter } from "./types";
import { countWords } from "./parse/blocks";

/**
 * Checks that fetched text is real, readable content for the book it claims to be.
 * Catches empty files, scanned pages with broken OCR, wrong-language text, and files
 * that belong to a different book.
 */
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
const ENGLISH_WORDS = new Set(
  "the of and to a in that it was he i his is with as for had you her she not but at on be my by which this have from they all were so me we him one said there an or been would no when what".split(
    " ",
  ),
);
const TITLE_STOPWORDS = new Set("the a an of and or in on to by with for from".split(" "));
const TITLE_WINDOW = 4_000;

function tokens(text: string): string[] {
  return text.toLowerCase().match(/\S+/g) ?? [];
}

function stripPunctuation(word: string): string {
  return word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
}

export function significantTitleWords(title: string): string[] {
  return tokens(title.split(/[;:(]/)[0] ?? title)
    .map(stripPunctuation)
    .filter((w) => w.length > 2 && !TITLE_STOPWORDS.has(w));
}

/**
 * @param requireTitleMatch set for sources where a file can be attached to the wrong record.
 */
export function checkQuality(
  chapters: Chapter[],
  title: string,
  options: { requireTitleMatch: boolean },
): QualityReport {
  const reasons: string[] = [];
  const blocks = chapters.flatMap((c) => c.blocks);
  const wordCount = countWords(blocks);
  if (wordCount < MIN_WORDS) reasons.push(`too short (${wordCount} words)`);

  const sample = tokens(
    blocks
      .slice(0, 400)
      .map((b) => b.text)
      .join(" "),
  ).slice(0, 8_000);
  if (sample.length > 0) {
    const clean = sample.filter((w) => /^[\p{L}'’-]+$/u.test(stripPunctuation(w) || "#")).length / sample.length;
    if (clean < MIN_CLEAN_WORD_SHARE) reasons.push(`text looks garbled (${Math.round(clean * 100)}% clean words)`);
    const english = sample.filter((w) => ENGLISH_WORDS.has(stripPunctuation(w))).length / sample.length;
    if (english < MIN_ENGLISH_SHARE) reasons.push("text does not look like English prose");
  }

  if (options.requireTitleMatch) {
    const opening = blocks
      .map((b) => b.text)
      .join(" ")
      .slice(0, TITLE_WINDOW)
      .toLowerCase();
    const titleWords = significantTitleWords(title);
    const found = titleWords.filter((w) => opening.includes(w)).length;
    if (titleWords.length > 0 && found < Math.ceil(titleWords.length / 2))
      reasons.push("opening text does not mention the title");
  }

  return { ok: reasons.length === 0, reasons, wordCount };
}

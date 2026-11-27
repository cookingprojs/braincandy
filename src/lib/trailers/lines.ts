import type { Block } from "@/lib/content/types";
import { splitDescriptionSentences } from "@/lib/content/description";
import { scoreText } from "@/lib/scene/scoring";

/**
 * Picks the trailer lines: the most atmospheric sentences from the opening of a book.
 * Only the opening is used, so a trailer never reveals what happens later.
 * The words are quoted exactly as written.
 */
const MIN_LENGTH = 40;
const MAX_LENGTH = 150;
const LINE_COUNT = 3;
/** A line must set a scene clearly; a passing mention of a room is not enough. */
const MIN_SCORE = 0.8;
/** Sentences are drawn from this many words at the start of the story. */
const OPENING_WORDS = 3_000;
/** Lines that address the reader, talk about the book, or are mostly dialogue tags score poorly. */
const UNSUITABLE =
  /\b(chapter|volume|preface|edition|copyright|transcriber|footnote|illustration)\b|^\s*["“']?[A-Z][a-z]+ said\b/i;

export interface TrailerLine {
  text: string;
  /** Scene signals the line evokes, for example "rain" or "dread". */
  signals: string[];
}

/** A full sentence: starts with a capital (or an opening quote), ends with end punctuation, quotes balanced. */
function isWholeSentence(text: string): boolean {
  if (!/^["“‘']?\p{Lu}/u.test(text) || !/[.!?]["”’']?$/.test(text)) return false;
  const straight = (text.match(/"/g) ?? []).length;
  const open = (text.match(/“/g) ?? []).length;
  const close = (text.match(/”/g) ?? []).length;
  return straight % 2 === 0 && open === close;
}

/** Dates, coordinates, and measurements read badly in a trailer. */
function hasFigures(text: string): boolean {
  return (text.match(/\d/g) ?? []).length >= 2 || /[°′″]/.test(text);
}

function cleanForDisplay(sentence: string): string {
  return sentence.replace(/_/g, "").replace(/\s+/g, " ").trim();
}

function openingSentences(blocks: Block[]): string[] {
  const sentences: string[] = [];
  let words = 0;
  for (const block of blocks) {
    if (block.kind !== "paragraph") continue;
    for (const sentence of splitDescriptionSentences(cleanForDisplay(block.text))) sentences.push(sentence.trim());
    words += block.text.split(/\s+/).length;
    if (words > OPENING_WORDS) break;
  }
  return sentences;
}

/** Scores a sentence by how strongly it sets a scene: place, weather, time, and mood. */
function atmosphereScore(sentence: string): { score: number; signals: string[] } {
  const hits = scoreText(sentence).filter((h) => h.category !== "cast");
  const score = hits.reduce((sum, h) => sum + (h.category === "action" ? h.score * 0.5 : h.score), 0);
  return { score, signals: hits.map((h) => h.signal) };
}

/**
 * Returns up to three lines in reading order, chosen for atmosphere and variety. Returns an
 * empty list when the opening has nothing suitable; the trailer then shows the description.
 */
export function pickTrailerLines(blocks: Block[]): TrailerLine[] {
  const candidates = openingSentences(blocks)
    .map((text, position) => ({ text, position, ...atmosphereScore(text) }))
    .filter(
      (c) =>
        c.text.length >= MIN_LENGTH &&
        c.text.length <= MAX_LENGTH &&
        c.score >= MIN_SCORE &&
        !UNSUITABLE.test(c.text) &&
        !hasFigures(c.text) &&
        isWholeSentence(c.text),
    )
    .sort((a, b) => b.score - a.score || a.position - b.position);

  const chosen: typeof candidates = [];
  const used = new Set<string>();
  for (const candidate of candidates) {
    // Prefer lines that add a new signal, so the three lines build a scene together.
    const adds = candidate.signals.some((s) => !used.has(s));
    if (!adds && chosen.length < LINE_COUNT - 1) continue;
    chosen.push(candidate);
    candidate.signals.forEach((s) => used.add(s));
    if (chosen.length === LINE_COUNT) break;
  }
  return chosen.sort((a, b) => a.position - b.position).map(({ text, signals }) => ({ text, signals }));
}

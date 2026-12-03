import type { Chapter } from "@/lib/content/types";

/** A place in the book where the search words appear, with a short excerpt around them. */
export interface SearchHit {
  chapter: number;
  block: number;
  /** The excerpt split around the match, so the match can be marked. */
  before: string;
  match: string;
  after: string;
}

/** Searches start from this many characters. */
export const MIN_QUERY = 2;
/** At most this many places are listed. */
export const MAX_HITS = 200;
const CONTEXT = 48;

/** Lower case without accents, so "cafe" finds "Café". Keeps the length of the text the same. */
function fold(text: string): string {
  return Array.from(text, (ch) => {
    const plain = ch.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    // Positions must line up with the original text, so a character that changes length stays.
    return plain.length === ch.length ? plain : ch;
  }).join("");
}

/**
 * Finds every place the query appears in the given chapters, in book order, ignoring case
 * and accents. Each block is listed once per match, with up to `CONTEXT` characters on each
 * side, cut at word boundaries. Breaks are skipped.
 */
export function searchChapters(chapters: Chapter[], query: string, limit = MAX_HITS): SearchHit[] {
  const needle = fold(query.trim().replace(/\s+/g, " "));
  if (needle.length < MIN_QUERY) return [];
  const hits: SearchHit[] = [];
  const ordered = [...chapters].sort((a, b) => a.index - b.index);
  for (const chapter of ordered) {
    for (let b = 0; b < chapter.blocks.length; b++) {
      const block = chapter.blocks[b]!;
      if (block.kind === "break") continue;
      const text = block.text.replace(/\s+/g, " ");
      const haystack = fold(text);
      let from = 0;
      for (;;) {
        const at = haystack.indexOf(needle, from);
        if (at < 0) break;
        hits.push(excerpt(chapter.index, b, text, at, needle.length));
        if (hits.length >= limit) return hits;
        from = at + needle.length;
      }
    }
  }
  return hits;
}

function excerpt(chapter: number, block: number, text: string, at: number, length: number): SearchHit {
  let start = Math.max(0, at - CONTEXT);
  let end = Math.min(text.length, at + length + CONTEXT);
  if (start > 0) start = text.indexOf(" ", start) + 1 || start;
  if (end < text.length) end = text.lastIndexOf(" ", end) > at + length ? text.lastIndexOf(" ", end) : end;
  return {
    chapter,
    block,
    before: (start > 0 ? "…" : "") + text.slice(start, at),
    match: text.slice(at, at + length),
    after: text.slice(at + length, end) + (end < text.length ? "…" : ""),
  };
}

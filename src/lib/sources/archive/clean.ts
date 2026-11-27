import { normalizeLineEndings } from "@/lib/content/text";

/** A header line must repeat on at least this many pages to be removed. */
const RUNNING_HEADER_MIN_PAGES = 5;
const RUNNING_HEADER_MAX_LENGTH = 60;

function firstAndLastLines(page: string[]): number[] {
  const filled = page.map((line, i) => (line.trim() ? i : -1)).filter((i) => i >= 0);
  if (filled.length === 0) return [];
  return [...new Set([filled[0]!, filled.at(-1)!])];
}

/** Page numbers and running headers look like this: digits, or capitals with an optional number. */
function looksLikePageFurniture(line: string): boolean {
  const trimmed = line.trim();
  if (/^\d{1,4}$/.test(trimmed)) return true;
  const letters = trimmed.replace(/[^\p{L}]/gu, "");
  return letters.length >= 3 && letters === letters.toUpperCase() && trimmed.length <= RUNNING_HEADER_MAX_LENGTH;
}

/**
 * Removes page furniture from Internet Archive OCR text. Pages are separated by form feeds.
 * Only the first and last line of a page are ever considered, and only when they look like
 * a page number or a repeated capitalised header. Every other line, including short lines
 * such as "I" or "No.", is kept, so the words of the book are not changed.
 */
export function cleanScannedText(raw: string): string {
  const pages = normalizeLineEndings(raw)
    .split("\f")
    .map((page) => page.split("\n"));
  if (pages.length < 2) return pages[0]?.join("\n").trim() ?? "";

  const edgeCounts = new Map<string, number>();
  for (const page of pages) {
    for (const i of firstAndLastLines(page)) {
      const key = page[i]!.trim().toLowerCase().replace(/\d+/g, "#");
      edgeCounts.set(key, (edgeCounts.get(key) ?? 0) + 1);
    }
  }

  const cleaned = pages.map((page) => {
    const drop = new Set(
      firstAndLastLines(page).filter((i) => {
        const line = page[i]!;
        if (/^\s*\d{1,4}\s*$/.test(line)) return true;
        const key = line.trim().toLowerCase().replace(/\d+/g, "#");
        return looksLikePageFurniture(line) && (edgeCounts.get(key) ?? 0) >= RUNNING_HEADER_MIN_PAGES;
      }),
    );
    return page.filter((_, i) => !drop.has(i)).join("\n");
  });

  return cleaned.join("\n").trim();
}

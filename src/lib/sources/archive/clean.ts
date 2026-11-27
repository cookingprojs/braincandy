/**
 * A running page header repeats on many pages and looks like a header: all capitals, or a
 * page number next to words. Ordinary repeated lines such as a character saying "No." are
 * kept, because they are part of the book.
 */
const RUNNING_HEADER_MIN_REPEATS = 8;
const RUNNING_HEADER_MAX_LENGTH = 60;

/**
 * Removes scanning artifacts from Internet Archive OCR text: page numbers, running page
 * headers, and words split across lines with a hyphen. The words of the book are kept.
 */
export function cleanScannedText(raw: string): string {
  const lines = raw.replace(/\r\n?/g, "\n").replace(/\f/g, "\n").split("\n");

  const counts = new Map<string, number>();
  for (const line of lines) {
    const key = line.trim().toLowerCase();
    if (key && key.length <= RUNNING_HEADER_MAX_LENGTH) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const looksLikeHeader = (line: string) => {
    const letters = line.replace(/[^\p{L}]/gu, "");
    const allCaps = letters.length >= 3 && letters === letters.toUpperCase();
    const numbered = /^\s*\d+\s+\S|\S\s+\d+\s*$/.test(line);
    return allCaps || numbered;
  };

  const kept = lines.filter((line) => {
    const trimmed = line.trim();
    const key = trimmed.toLowerCase();
    if (/^\d{1,4}$/.test(key) || /^[ivxlc]{1,6}\.?$/.test(key)) return false;
    const repeated = key.length > 0 && (counts.get(key) ?? 0) >= RUNNING_HEADER_MIN_REPEATS;
    return !(repeated && looksLikeHeader(trimmed));
  });

  return kept
    .join("\n")
    .replace(/(\p{L})-\n\s*(\p{Ll})/gu, "$1$2")
    .trim();
}

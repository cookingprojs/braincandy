/**
 * Scanned books (Internet Archive OCR) carry page furniture into the text: running headers
 * with page numbers ("2 THE TWELVE DANCING PRINCESSES"), printers' signature marks ("R. B"),
 * lone page numbers, and specks read as symbols ("••' ,"). None of it is the book's words,
 * and a narrator reading it aloud is nonsense, so such paragraphs are left out when a book
 * is parsed. Real short lines ("THE END", "CONTENTS", a line of dialogue) are kept.
 */

/** Letters as a share of the visible characters. */
export function letterShare(text: string): number {
  const visible = text.replace(/\s+/g, "");
  if (visible.length === 0) return 0;
  return (visible.match(/\p{L}/gu)?.length ?? 0) / visible.length;
}

const RUNNING_HEADER = /^(?:\d{1,4}\s+[^a-z]{3,60}|[^a-z]{3,60}\s+\d{1,4})$/u;
const SIGNATURE_MARK = /^(?:[A-Z]{1,2}\.?\s?){1,3}\d{0,2}$/;
const PAGE_NUMBER = /^[\divxlcdm]{1,4}\s*$/i;

export function isPageFurniture(text: string): boolean {
  const t = text.trim();
  if (t.length === 0) return true;
  // Specks and symbols; numbers are judged by the page-number rules below.
  if (!/\d/.test(t) && letterShare(t) < 0.5) return true;
  if (t.length <= 70 && RUNNING_HEADER.test(t) && /\p{Lu}{3}/u.test(t)) return true;
  // A roman numeral is a section heading, not a signature mark.
  if (t.length <= 8 && SIGNATURE_MARK.test(t) && /[.\d]/.test(t) && !/^[IVXLCDM]+\.?$/.test(t)) return true;
  if (PAGE_NUMBER.test(t) && /\d/.test(t)) return true;
  return false;
}

/**
 * Text a voice can read: a sentence that is mostly symbols or broken characters is skipped
 * (read silently) rather than spelled out.
 */
export function speakable(text: string): boolean {
  return letterShare(text) >= 0.5 && !/\uFFFD|Ã[\u0080-\u00BF]|â€/.test(text);
}

/** Broken character encoding (text decoded with the wrong character set), per 1,000 words. */
export function encodingErrorsPerThousand(words: string[]): number {
  if (words.length === 0) return 0;
  const broken = words.filter((w) => /\uFFFD|Ã[\u0080-\u00BF]|â€|Â[\u00A0-\u00BF]/.test(w)).length;
  return (broken / words.length) * 1000;
}

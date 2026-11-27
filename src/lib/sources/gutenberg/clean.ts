import { normalizeLineEndings } from "@/lib/content/text";

/**
 * Removes the Project Gutenberg header, footer, and license text.
 * The Project Gutenberg license allows redistribution of public-domain text once the
 * Project Gutenberg trademark and license text are removed.
 */
const START_MARKER = /\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG E-?BOOK[^*]*\*{3}/i;
const END_MARKER = /\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG E-?BOOK[^*]*\*{3}/i;
const PRODUCED_BY = /^\s*(?:produced|prepared|transcribed|e-?text prepared) by[^\n]*(?:\n[^\n]+)*\n\s*\n/i;

export function stripGutenbergBoilerplate(raw: string): string {
  let text = normalizeLineEndings(raw).replace(/^\uFEFF/, "");
  const start = text.match(START_MARKER);
  if (start?.index !== undefined) text = text.slice(start.index + start[0].length);
  const end = text.match(END_MARKER);
  if (end?.index !== undefined) text = text.slice(0, end.index);
  text = text.replace(PRODUCED_BY, "");
  // Remove remaining lines that mention the Project Gutenberg name.
  text = text
    .split("\n")
    .filter((line) => !/project gutenberg/i.test(line))
    .join("\n");
  return text.trim();
}

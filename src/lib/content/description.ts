/** Words that suggest a sentence talks about how the story ends. */
const SPOILER_HINT =
  /\b(end(s|ing)?|finally|ultimately|eventually|dies|death of|killed|murder(s|ed)?|reveal\w*|twist|climax|conclu\w*|tragic(ally)?)\b/i;
const MAX_LENGTH = 220;

/**
 * Builds a spoiler-safe description from a catalog summary: the opening sentences only,
 * stopping before any sentence that hints at the ending.
 */
export function spoilerSafeDescription(summary: string): string {
  const cleaned = summary
    .replace(/\(This is an automatically generated summary\.?\)/i, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  const sentences = cleaned.match(/[^.!?]+[.!?]+/g) ?? [cleaned];
  const kept: string[] = [];
  for (const sentence of sentences) {
    if (SPOILER_HINT.test(sentence)) break;
    kept.push(sentence.trim());
    if (kept.length >= 2 || kept.join(" ").length > MAX_LENGTH) break;
  }
  return kept.join(" ");
}

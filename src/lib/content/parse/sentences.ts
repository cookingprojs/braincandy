const SENTENCE_PATTERN = /[^.!?]+(?:[.!?]+["'\u2019\u201d)\]]*)+\s*|[^.!?]+$/g;

/**
 * Splits a block into sentences for highlighting and narration.
 * Joining the result always returns the original text exactly.
 */
export function splitSentences(text: string): string[] {
  const parts = text.match(SENTENCE_PATTERN);
  if (!parts || parts.join("") !== text) return [text];
  return parts;
}

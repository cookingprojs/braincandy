const SENTENCE_PATTERN = /[^.!?]+(?:[.!?]+["'\u2019\u201d)\]]*)+\s*|[^.!?]+$/g;

/**
 * Titles, abbreviations, and initials that end in a full stop but do not end a sentence:
 * "Mr. Hyde", "M. R. James", "St. Petersburg". A lone "I." is a word, so it does end one.
 */
const ABBREVIATION =
  /(?:^|[\s("'\u2018\u201c])(?:Mr|Mrs|Ms|Messrs|Dr|St|Mt|Rev|Prof|Capt|Col|Gen|Lt|Sgt|Hon|Jr|Sr|Vol|vs|viz|i\.e|e\.g|(?!I\.)\p{Lu})\.\s*$/u;

/** Whether the text ends in an abbreviation, so a sentence break there would be wrong. */
export function endsWithAbbreviation(text: string): boolean {
  return ABBREVIATION.test(text);
}

/**
 * Splits a block into sentences for highlighting and narration.
 * Joining the result always returns the original text exactly.
 */
export function splitSentences(text: string): string[] {
  const parts = text.match(SENTENCE_PATTERN);
  if (!parts || parts.join("") !== text) return [text];
  const sentences: string[] = [];
  for (const part of parts) {
    const last = sentences.length - 1;
    if (last >= 0 && endsWithAbbreviation(sentences[last]!)) sentences[last] += part;
    else sentences.push(part);
  }
  return sentences;
}

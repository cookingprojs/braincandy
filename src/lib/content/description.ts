/** Words that suggest a sentence talks about how the story ends. */
const SPOILER_HINT =
  /\b(end(s|ing)?|finally|ultimately|eventually|turns out|dies|died|kill(s|ed|er)?|murder(s|ed|er)?|suicide|betray\w*|reveal\w*|twist|climax|conclu\w*|tragic(ally)?)\b/i;
const MAX_LENGTH = 220;
const MIN_LENGTH = 25;
/** Library catalog notes about the physical book, not about the story. */
const CATALOG_NOTE =
  /\b(\d+\s*(p\.|pages?|leaves|cm|plates?|ill\.|illus\w*)|frontis\w*|vol\.\s*\d|edition|reprint\w*|bibliograph\w*|microform|digitized|scanned)\b/i;
const MAX_SENTENCES = 2;

/**
 * Builds a spoiler-safe description from a catalog summary: the opening sentences only,
 * stopping before any sentence that hints at the ending, and never longer than MAX_LENGTH.
 * Library catalog notes ("307 pages, 20 cm") are not descriptions and give an empty result.
 */
export function spoilerSafeDescription(summary: string): string {
  const cleaned = summary
    .replace(/\(This is an automatically generated summary\.?\)/i, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";

  const kept: string[] = [];
  for (const raw of cleaned.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [cleaned]) {
    const sentence = raw.trim();
    if (!sentence || SPOILER_HINT.test(sentence)) break;
    if (kept.length > 0 && [...kept, sentence].join(" ").length > MAX_LENGTH) break;
    kept.push(sentence);
    if (kept.length >= MAX_SENTENCES) break;
  }

  const text = kept.join(" ");
  if (text.length < MIN_LENGTH || CATALOG_NOTE.test(text)) return "";
  if (text.length <= MAX_LENGTH) return text;
  const cut = text.lastIndexOf(" ", MAX_LENGTH);
  return `${text.slice(0, cut > 0 ? cut : MAX_LENGTH).replace(/[,;:]$/, "")}…`;
}

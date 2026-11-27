/**
 * Collapses duplicates in a list of books: the same work from two sources or two scans, and
 * the volumes of one multi-volume set. The first occurrence wins, so callers sort first.
 */
export interface DedupeItem {
  title: string;
  author: string;
}

const VOLUME_SUFFIX =
  /\s*[—–-]?\s*\b(?:vol(?:ume)?|v|part|book|no|number)\.?\s*(?:[ivxlc]+|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b.*$/i;

/** "The Works of Edgar Allan Poe — Volume 2" and "Dracula; or ..." reduce to their core title. */
export function workKey(item: DedupeItem): string {
  const title = item.title
    .split(/[;:(]/)[0]!
    .replace(VOLUME_SUFFIX, "")
    .toLowerCase()
    .replace(/^(?:the|a|an)\s+/, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  const surname =
    item.author
      .toLowerCase()
      .replace(/[^\p{L}\s-]+/gu, " ")
      .trim()
      .split(/\s+/)
      .at(-1) ?? "";
  return `${title}|${surname}`;
}

export function dedupeWorks<T extends DedupeItem>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = workKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

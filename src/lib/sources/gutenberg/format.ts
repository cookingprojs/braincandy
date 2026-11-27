/** "Shelley, Mary Wollstonecraft, 1797-1851" becomes "Mary Wollstonecraft Shelley". */
export function formatAuthor(authors: string): string {
  const first = authors.split(";")[0] ?? "";
  const cleaned = first
    .replace(/\[[^\]]*\]/g, "")
    .replace(/\([^)]*\)/g, "")
    .replace(/,?\s*(?:approximately\s*)?-?\d{1,4}\??\s*(?:BCE?)?\s*-?\s*(?:\d{1,4}\??)?\s*$/i, "")
    .trim();
  const parts = cleaned
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return "Unknown author";
  if (parts.length === 1) return parts[0]!;
  const [last, given, ...rest] = parts;
  return [given, last, ...rest].join(" ").replace(/\s+/g, " ").trim();
}

/** Joins wrapped titles onto one line. */
export function formatTitle(title: string): string {
  return title
    .replace(/\s*\r?\n\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

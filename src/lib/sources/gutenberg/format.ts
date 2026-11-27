import { formatPersonName } from "@/lib/content/text";

/** Gutenberg lists authors as "Last, First, dates; Next author". */
export const formatAuthor = formatPersonName;

/** Joins wrapped titles onto one line. */
export function formatTitle(title: string): string {
  return title
    .replace(/\s*\r?\n\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

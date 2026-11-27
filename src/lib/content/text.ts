/** Converts Windows and old Mac line endings to "\n". */
export function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}

const LIFE_DATES = /^(?:approximately\s*)?-?\d{1,4}\??\s*(?:BCE?)?\s*-?\s*(?:\d{1,4}\??)?\.?$/i;
const ROLES = /^(?:author|editor|ed\.|compiler|translator|tr\.|illustrator|contributor|joint author)\.?$/i;
const HONORIFICS = /^(?:sir|dame|lady|lord|mrs?\.?|miss|rev\.?|dr\.?|captain|baron|baroness|count|countess)$/i;

/**
 * Turns a catalog name in "Last, First, dates, role" form into "First Last".
 * "Shelley, Mary Wollstonecraft, 1797-1851" gives "Mary Wollstonecraft Shelley";
 * "Doyle, Arthur Conan, Sir, 1859-1930, author" gives "Sir Arthur Conan Doyle".
 * Bracketed notes, life dates, and roles are removed; only the first of several authors is used.
 */
export function formatPersonName(name: string): string {
  const first = (name.split(";")[0] ?? "").replace(/\[[^\]]*\]/g, "").replace(/\([^)]*\)/g, "");
  const parts = first
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && !LIFE_DATES.test(p) && !ROLES.test(p));
  const honorifics = parts.filter((p) => HONORIFICS.test(p));
  const [last, given, ...rest] = parts.filter((p) => !HONORIFICS.test(p));
  if (!last) return "Unknown author";
  return [...honorifics, given, last, ...rest].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

const MAX_COVER_TITLE = 60;

/**
 * The title as printed on a cover: the main title only, without subtitles such as
 * "; or, …", ": Being an account of …", or ", and other stories".
 */
export function coverTitle(title: string): string {
  const main = title
    .split(/[;:]|,?\s+(?:being|or|and other)\s/i)[0]!
    .replace(/[,.\s]+$/, "")
    .trim();
  if (main.length <= MAX_COVER_TITLE) return main;
  const cut = main.lastIndexOf(" ", MAX_COVER_TITLE);
  return `${main.slice(0, cut > 0 ? cut : MAX_COVER_TITLE)}…`;
}

/**
 * The title line a trailer's voice-over reads: the cover title and the author's name, without
 * the life dates and roles some library records carry ("Arthur Conan Doyle 1859-1930 author",
 * "Joseph Jacobs ed.").
 */
export function spokenTitleLine(title: string, author: string): string {
  const name = author
    .replace(/\b(?:b\.|d\.|fl\.|ca\.)?\s*\d{3,4}\??\s*-\s*(?:\d{2,4}\??)?/gi, " ")
    .replace(/\b(?:author|editor|ed\.?|eds\.?|comp\.?|compiler|translator|tr\.|illustrator|ill\.)(?=\s|,|$)/gi, " ")
    .replace(/\s*,\s*(?=,|$)/g, "")
    .replace(/\s+/g, " ")
    .replace(/[,\s]+$/, "")
    .trim();
  return name ? `${coverTitle(title)}. By ${name}.` : `${coverTitle(title)}.`;
}

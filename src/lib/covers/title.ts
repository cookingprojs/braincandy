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

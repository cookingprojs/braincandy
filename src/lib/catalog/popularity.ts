/**
 * Whether a book is popular, by its library's own download figures: Project Gutenberg counts
 * downloads in the last 30 days, the Internet Archive counts all of them. Pure, so covers,
 * cards, and trailers all agree.
 */
const POPULAR_AT: Record<string, { downloads: number; label: (n: string) => string }> = {
  gutenberg: { downloads: 20_000, label: (n) => `${n} downloads on Project Gutenberg in the last 30 days` },
  archive: { downloads: 50_000, label: (n) => `${n} downloads on the Internet Archive` },
};

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 0 });

export function popularLabel(source: string, popularity: number): string | null {
  const rule = POPULAR_AT[source];
  if (!rule || popularity < rule.downloads) return null;
  return rule.label(compact.format(popularity));
}

export function isPopular(source: string, popularity: number): boolean {
  return popularLabel(source, popularity) !== null;
}

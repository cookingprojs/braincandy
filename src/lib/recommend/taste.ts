import type { CatalogBook } from "@/lib/catalog/store";

/**
 * The reader's own words about what they like ("ghost stories, detectives, something
 * funny") turned into a ranking of the books already in the feed. Each word, and the
 * subject words it stands for, is matched against a book's title, subjects, and
 * description; books that match come first, best first, and the rest keep their order.
 * Deterministic and explainable, and it only reorders the cached pool, so it costs no
 * database reads.
 */
const STOP = new Set(
  "a an and any are about books book but by for from i i'd i'm in into is it its like love me more my of on or read reading some something stories story that the to want with would".split(
    " ",
  ),
);

/** Everyday words and the subject words they mean. */
const MEANS: Record<string, string[]> = {
  scary: ["horror", "ghost", "supernatural"],
  spooky: ["ghost", "haunted", "supernatural", "horror"],
  creepy: ["horror", "ghost"],
  romance: ["love", "romance", "courtship"],
  romantic: ["love", "romance"],
  funny: ["humor", "humorous", "comic"],
  detective: ["detective", "mystery", "crime"],
  detectives: ["detective", "mystery", "crime"],
  crime: ["crime", "detective", "mystery"],
  space: ["science fiction", "space", "mars"],
  scifi: ["science fiction"],
  robots: ["science fiction"],
  magic: ["fantasy", "fairy", "magic"],
  fairy: ["fairy", "fairy tales"],
  pirates: ["pirates", "sea stories", "adventure"],
  sea: ["sea stories", "voyages", "ocean"],
  kids: ["juvenile", "children"],
  children: ["juvenile", "children"],
  vampires: ["vampire", "dracula"],
  vampire: ["vampire", "dracula"],
  history: ["history", "historical"],
  war: ["war"],
  animals: ["animals", "dogs", "horses"],
  poems: ["poetry"],
  poetry: ["poetry"],
  short: ["short stories"],
};

export interface Taste {
  /** Plain words to look for, lower case. */
  terms: string[];
}

export function parseTaste(text: string): Taste {
  const words = text.toLowerCase().match(/[a-z][a-z'-]*/g) ?? [];
  const terms = new Set<string>();
  for (const word of words.slice(0, 40)) {
    if (STOP.has(word) || word.length < 3) continue;
    terms.add(word.replace(/s$/, ""));
    for (const meant of MEANS[word] ?? []) terms.add(meant);
  }
  return { terms: [...terms].slice(0, 30) };
}

function count(haystack: string, term: string): number {
  return haystack.includes(term) ? 1 : 0;
}

export function tasteScore(book: Pick<CatalogBook, "title" | "subjects" | "description">, taste: Taste): number {
  const title = book.title.toLowerCase();
  const subjects = book.subjects.join(" ; ").toLowerCase();
  const description = (book.description ?? "").toLowerCase();
  let score = 0;
  for (const term of taste.terms)
    score += 3 * count(title, term) + 2 * count(subjects, term) + count(description, term);
  return score;
}

/** The books that fit the taste first (best first), then the rest in their usual order. */
export function rankByTaste<T extends Pick<CatalogBook, "title" | "subjects" | "description">>(
  books: T[],
  text: string,
): T[] {
  const taste = parseTaste(text);
  if (taste.terms.length === 0) return books;
  return books
    .map((book, index) => ({ book, index, score: tasteScore(book, taste) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((s) => s.book);
}

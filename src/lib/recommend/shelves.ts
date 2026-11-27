import type { CatalogBook } from "@/lib/catalog/store";
import { orderedFeed } from "./feed";

/**
 * Shelf rows for the desktop home. Rows are built from book data (subjects and length), so
 * they work for any catalog and grow as the daily job checks more books.
 */
interface ShelfRule {
  id: string;
  title: string;
  matches: (book: CatalogBook) => boolean;
}

export interface Shelf {
  id: string;
  title: string;
  books: CatalogBook[];
}

const SHORT_READ_WORDS = 40_000;
const LONG_READ_WORDS = 120_000;
/** A row needs at least this many books to look like a shelf. */
const MIN_ROW = 4;
const MAX_ROW = 24;
const FEATURED_COUNT = 5;

const bySubject =
  (pattern: RegExp) =>
  (book: CatalogBook): boolean =>
    book.subjects.some((s) => pattern.test(s)) || pattern.test(book.title);

const SHORT: ShelfRule = {
  id: "short",
  title: "Short reads",
  matches: (b) => b.wordCount > 0 && b.wordCount < SHORT_READ_WORDS,
};

const RULES: Record<string, ShelfRule[]> = {
  kiroween: [
    { id: "ghosts", title: "Ghost stories", matches: bySubject(/\bghost|haunt/i) },
    { id: "vampires", title: "Vampires", matches: bySubject(/vampire|dracula/i) },
    { id: "gothic", title: "Gothic classics", matches: bySubject(/gothic/i) },
    { id: "mystery", title: "Mysteries and detectives", matches: bySubject(/detective|mystery|crime/i) },
    {
      id: "monsters",
      title: "Monsters and the supernatural",
      matches: bySubject(/monster|supernatural|occult|horror/i),
    },
    SHORT,
    { id: "long", title: "For long dark nights", matches: (b) => b.wordCount > LONG_READ_WORDS },
  ],
  everyday: [
    { id: "adventure", title: "Adventure", matches: bySubject(/adventure|sea stories|voyages/i) },
    { id: "love", title: "Love stories", matches: bySubject(/love stories|romance|courtship/i) },
    { id: "scifi", title: "Science fiction", matches: bySubject(/science fiction|space|mars/i) },
    { id: "fantasy", title: "Fairy tales and fantasy", matches: bySubject(/fairy|fantasy|folklore|legends/i) },
    { id: "humor", title: "Humor", matches: bySubject(/humor|humorous|comic/i) },
    SHORT,
  ],
};

export interface HomeLayout {
  featured: CatalogBook[];
  shelves: Shelf[];
}

/**
 * The desktop home for a theme: a few featured books for the hero, a "Popular now" row,
 * then one row per shelf rule that has enough books. A book appears in several rows when
 * it fits several shelves, as on streaming services.
 */
export async function homeLayout(themeId: string): Promise<HomeLayout> {
  const books = await orderedFeed(themeId);
  const featured = books.slice(0, FEATURED_COUNT);
  const shelves: Shelf[] = [
    { id: "popular", title: "Popular now", books: books.slice(FEATURED_COUNT, FEATURED_COUNT + MAX_ROW) },
  ];
  for (const rule of RULES[themeId] ?? []) {
    const rowBooks = books.filter(rule.matches).slice(0, MAX_ROW);
    if (rowBooks.length >= MIN_ROW) shelves.push({ id: rule.id, title: rule.title, books: rowBooks });
  }
  return { featured, shelves: shelves.filter((s) => s.books.length >= MIN_ROW) };
}

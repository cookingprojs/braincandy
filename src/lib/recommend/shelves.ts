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

/**
 * Books written for children, by their library subjects. "Children -- Fiction" means a book
 * about children (The Turn of the Screw), so only subjects that mean "for children" count.
 */
const FOR_CHILDREN =
  /juvenile (fiction|literature|poetry)|children's (literature|stories|poetry|books)|children & young adult|nursery rhymes|picture books|fairy tales/i;
/** Never on a children's shelf, whatever else the subjects say. */
const NOT_FOR_CHILDREN = /erotic|sexual|murder|serial killers|torture/i;
const SPOOKY = /ghost|haunt|witch|halloween|goblin|monster|magic|mystery|fairy|legend|spirit/i;

export function forChildren(book: CatalogBook): boolean {
  const subjects = book.subjects.join(" ; ");
  return FOR_CHILDREN.test(subjects) && !NOT_FOR_CHILDREN.test(subjects);
}

/** The kids' shelf for a theme: spooky-but-friendly at Kiroween, every children's book otherwise. */
const KIDS: Record<string, ShelfRule> = {
  kiroween: {
    id: "kids",
    title: "Spooky stories for kids",
    matches: (b) => forChildren(b) && (SPOOKY.test(b.subjects.join(" ")) || SPOOKY.test(b.title)),
  },
  everyday: { id: "kids", title: "For kids", matches: forChildren },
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

/** Featured books are picked from this many at the top of the feed. */
const FEATURED_FROM = 40;

/** A few books from the top of the feed, in a random order, for the hero. */
export function pickFeatured<T>(books: T[], random: () => number): T[] {
  const pool = books.slice(0, FEATURED_FROM);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, FEATURED_COUNT);
}

export interface HomeLayout {
  featured: CatalogBook[];
  shelves: Shelf[];
}

/**
 * The desktop home for a theme: a few featured books for the hero, a "Popular now" row,
 * the kids' row, then one row per shelf rule that has enough books. A book appears in
 * several rows when it fits several shelves, as on streaming services. Children's books are
 * few in each theme's pool, so the kids' row draws on every pool (each is cached).
 */
export async function homeLayout(themeId: string): Promise<HomeLayout> {
  const books = await orderedFeed(themeId);
  // The featured trailers change on every visit: a fresh pick from the top of the feed.
  const featured = pickFeatured(books, Math.random);
  const chosen = new Set(featured.map((b) => b.id));
  const shelves: Shelf[] = [
    { id: "popular", title: "Popular now", books: books.filter((b) => !chosen.has(b.id)).slice(0, MAX_ROW) },
  ];
  const kids = KIDS[themeId];
  if (kids) {
    const others = await Promise.all(
      Object.keys(RULES)
        .filter((id) => id !== themeId)
        .map((id) => orderedFeed(id).catch(() => [] as CatalogBook[])),
    );
    const seen = new Set<string>();
    const pool = [...books, ...others.flat()].filter((b) => !seen.has(b.id) && Boolean(seen.add(b.id)));
    const rowBooks = pool.filter(kids.matches).slice(0, MAX_ROW);
    if (rowBooks.length >= MIN_ROW) shelves.push({ id: kids.id, title: kids.title, books: rowBooks });
  }
  for (const rule of RULES[themeId] ?? []) {
    const rowBooks = books.filter(rule.matches).slice(0, MAX_ROW);
    if (rowBooks.length >= MIN_ROW) shelves.push({ id: rule.id, title: rule.title, books: rowBooks });
  }
  return { featured, shelves: shelves.filter((s) => s.books.length >= MIN_ROW) };
}

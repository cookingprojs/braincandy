import type { CatalogBook } from "@/lib/catalog/store";
import { orderedFeed } from "./feed";
import { forChildren } from "./children";
import { mediaIndex } from "@/lib/ai/index";

export { forChildren };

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

const SPOOKY = /ghost|haunt|witch|halloween|goblin|monster|magic|mystery|fairy|legend|spirit/i;

/** Children's books about a holiday's subjects (or its title words). */
function kidsAbout(pattern: RegExp): ShelfRule["matches"] {
  return (b) => forChildren(b) && (pattern.test(b.subjects.join(" ")) || pattern.test(b.title));
}

/** The kids' shelf for a theme: spooky-but-friendly at Kiroween, every children's book otherwise. */
const KIDS: Record<string, ShelfRule> = {
  kiroween: {
    id: "kids",
    title: "Spooky stories for kids",
    matches: (b) => forChildren(b) && (SPOOKY.test(b.subjects.join(" ")) || SPOOKY.test(b.title)),
  },
  everyday: { id: "kids", title: "For kids", matches: forChildren },
  christmas: {
    id: "kids",
    title: "Christmas stories for kids",
    matches: kidsAbout(/christmas|winter|snow|santa|fairy|toy/i),
  },
  hanukkah: { id: "kids", title: "Stories for kids", matches: kidsAbout(/jew|hebrew|bible|legend|fairy|folklore/i) },
  genna: { id: "kids", title: "Tales for kids", matches: kidsAbout(/africa|ethiopia|folklore|fairy|legend|animal/i) },
  lunar: {
    id: "kids",
    title: "Tales for kids",
    matches: kidsAbout(/china|chinese|japan|korea|folklore|fairy|dragon/i),
  },
  diwali: { id: "kids", title: "Tales for kids", matches: kidsAbout(/india|hindu|fable|folklore|fairy|jungle/i) },
  ramadan: {
    id: "kids",
    title: "Tales for kids",
    matches: kidsAbout(/arabian|arab|persia|egypt|folklore|fairy|legend/i),
  },
  nowruz: { id: "kids", title: "Tales for kids", matches: kidsAbout(/persia|iran|folklore|fairy|legend|animal/i) },
  enkutatash: {
    id: "kids",
    title: "Tales for kids",
    matches: kidsAbout(/africa|ethiopia|folklore|fairy|legend|animal/i),
  },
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
  christmas: [
    { id: "christmas", title: "Christmas tales", matches: bySubject(/christmas|santa claus|nativity|carol/i) },
    { id: "winter", title: "Winter's tales", matches: bySubject(/winter|snow|ice|frost/i) },
    { id: "fairy", title: "Fairy tales by the fire", matches: bySubject(/fairy|folklore|legends/i) },
    SHORT,
    { id: "long", title: "For long winter nights", matches: (b) => b.wordCount > LONG_READ_WORDS },
  ],
  hanukkah: [
    { id: "jewish", title: "Jewish stories", matches: bySubject(/jew|jewish|hebrew|yiddish/i) },
    { id: "legends", title: "Legends and wisdom", matches: bySubject(/legend|folklore|talmud|midrash|proverb/i) },
    { id: "history", title: "History and heroes", matches: bySubject(/history|maccabe|biography/i) },
    SHORT,
  ],
  genna: [
    { id: "ethiopia", title: "Ethiopia and Abyssinia", matches: bySubject(/ethiopia|abyssinia|abissinia/i) },
    { id: "africa", title: "Tales from Africa", matches: bySubject(/africa/i) },
    { id: "saints", title: "Saints and legends", matches: bySubject(/saint|legend|folklore|church/i) },
    SHORT,
  ],
  lunar: [
    { id: "china", title: "Tales from China", matches: bySubject(/china|chinese/i) },
    { id: "japan", title: "Japan and Korea", matches: bySubject(/japan|korea/i) },
    { id: "wisdom", title: "Old wisdom", matches: bySubject(/confuci|tao|philosophy|proverb/i) },
    SHORT,
  ],
  diwali: [
    { id: "epics", title: "The Ramayana and the Mahabharata", matches: bySubject(/ramayana|mahabharata|epic/i) },
    { id: "india", title: "Tales from India", matches: bySubject(/india|hindu|bengal/i) },
    { id: "fables", title: "Fables and jungle stories", matches: bySubject(/fable|jataka|panchatantra|jungle/i) },
    SHORT,
  ],
  ramadan: [
    { id: "nights", title: "The Arabian Nights", matches: bySubject(/arabian nights|thousand and one/i) },
    { id: "lands", title: "Arabia, Persia and Egypt", matches: bySubject(/arab|persia|egypt|turkey|moors/i) },
    { id: "wisdom", title: "Poets and wisdom", matches: bySubject(/poetry|proverb|rumi|hafiz|khayyam|philosophy/i) },
    SHORT,
  ],
  nowruz: [
    { id: "persia", title: "Tales from Persia", matches: bySubject(/persia|iran|shahnameh/i) },
    { id: "poets", title: "Persian poets", matches: bySubject(/khayyam|rumi|hafiz|saadi|poetry/i) },
    { id: "spring", title: "Spring and gardens", matches: bySubject(/spring|garden|flower|nature/i) },
    SHORT,
  ],
  enkutatash: [
    { id: "ethiopia", title: "Ethiopia and Abyssinia", matches: bySubject(/ethiopia|abyssinia|abissinia/i) },
    { id: "africa", title: "Tales from Africa", matches: bySubject(/africa/i) },
    { id: "legends", title: "Saints and legends", matches: bySubject(/saint|legend|folklore|church/i) },
    SHORT,
  ],
};

/** Featured books are picked from this many at the top of the feed. */
const FEATURED_FROM = 40;

/** A few books from the top of the feed, in a random order, for the hero. */
export function pickFeatured<T extends { id: string }>(
  books: T[],
  random: () => number,
  voiced: Set<string> = new Set(),
): T[] {
  const pool = books.slice(0, FEATURED_FROM);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  // Trailers with a recorded voice-over lead the hero; the rest follow, still shuffled.
  return [...pool.filter((b) => voiced.has(b.id)), ...pool.filter((b) => !voiced.has(b.id))].slice(0, FEATURED_COUNT);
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
  const featured = pickFeatured(books, Math.random, new Set((await mediaIndex()).voiced));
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

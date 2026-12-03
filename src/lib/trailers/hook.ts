import { splitDescriptionSentences, spoilerSafeDescription } from "@/lib/content/description";
import { endsWithAbbreviation } from "@/lib/content/parse/sentences";
import type { AtmosphereId } from "@/lib/scene/mapping";

/**
 * The trailer hook: one or two short lines that say what the book is about, without
 * spoilers, shown before the title and author. A good catalog summary is used when there
 * is one (its opening sentence, checked for spoilers). Library catalogs often hold contents
 * lists or rights notes instead, so otherwise the hook is written from the book's genre and
 * from how its opening feels: where it begins and the moods it sets. Only the opening is
 * used, so a hook never gives away what happens later.
 */
export interface Opening {
  atmosphere: AtmosphereId;
  /** Mood signals of the opening, most frequent first (for example "dread", "wonder"). */
  moods: string[];
  /** Action signals of the opening, most frequent first (for example "sail", "walk"). */
  actions: string[];
}

const MAX_HOOK = 140;
/** Catalog text that is not a description: contents lists, rights notes, physical details. */
const NOT_A_HOOK =
  /--|\brights?\b|licen[cs]e|\bpages?\b|\bcm\b|\bincluding\b|\bedition\b|translated|illustrat|contents|\bvol\b|opposite pages|automatically generated/i;

const GENRES: Array<[RegExp, string]> = [
  [/ghost/i, "A ghost story"],
  [/horror|terror|vampire|werewolf|monster/i, "A dark tale"],
  [/gothic/i, "A gothic tale"],
  [/fairy|folklore|folk tales|legends/i, "Old tales"],
  [/love stor|romance/i, "A love story"],
  [/detective|mystery|crime/i, "A mystery"],
  [/science fiction|time travel/i, "A tale of science"],
  [/sea stor|adventure|voyages/i, "An adventure"],
];

const BEGINS: Partial<Record<AtmosphereId, string>> = {
  rain: "on a rain-soaked night",
  storm: "in the heart of a storm",
  snow: "in the frozen north",
  fog: "in a thick fog",
  forest: "deep in the woods",
  ocean: "at sea",
  mountains: "high in the mountains",
  hearth: "by a fireside",
  graveyard: "among the graves",
  night: "on a dark night",
};

const THEMES: Record<string, string> = {
  dread: "terror",
  wonder: "wonder",
  love: "love",
  sorrow: "loss",
  joy: "delight",
  anger: "rage",
  calm: "quiet days",
  sail: "a voyage",
  walk: "a journey",
  fight: "a struggle",
  embrace: "a meeting",
};

const DARK_MOODS = new Set(["dread", "sorrow", "wonder", "anger"]);

/** Sentences about the book rather than the story: "X by Y is a Gothic novel published in 1818." */
const ABOUT_THE_BOOK =
  /\bpublished\b|\bwritten (?:in|by|during)\b|\bis an? (?:[\w-]+ ){0,3}(?:novel|collection|book|work|novella|anthology)\b/i;

/**
 * A summary sentence worth showing, or "" when the catalog text is not a real description.
 * Sentences about the book itself (author, year, form) are skipped, since the title card
 * already says who wrote it; the first sentence about the story is used.
 */
function summaryHook(description: string, title: string): string {
  // Some catalogs repeat the summary twice in one field.
  const text = description.replace(/\(This is an automatically generated summary\.?\)/i, "").trim();
  const repeat = text.length > 60 ? text.indexOf(text.slice(0, 30), 30) : -1;
  const once = repeat > 0 ? text.slice(0, repeat).trim() : text;
  const mainTitle = title.split(/[;:]/)[0]!.trim().toLowerCase();
  for (const sentence of splitDescriptionSentences(once)) {
    if (ABOUT_THE_BOOK.test(sentence) || (mainTitle.length > 3 && sentence.toLowerCase().includes(mainTitle))) continue;
    const safe = spoilerSafeDescription(sentence);
    // The first story sentence decides: if it hints at the ending, no summary is used.
    // Catalog fields are sometimes cut off mid-sentence ("... Dr. Jekyll and Mr.").
    const complete =
      /[.!?]["”’]?$/.test(safe) && !endsWithAbbreviation(safe) && (safe.match(/"/g) ?? []).length % 2 === 0;
    if (!safe || !complete || NOT_A_HOOK.test(safe) || safe.length > MAX_HOOK) return "";
    return safe;
  }
  return "";
}

export function trailerHook(
  book: { description: string; subjects: string[]; title: string },
  opening: Opening,
): string[] {
  const summary = summaryHook(book.description, book.title);
  if (summary) return [summary];

  const lines: string[] = [];
  const begins = BEGINS[opening.atmosphere];
  if (begins) lines.push(`It begins ${begins}.`);

  const text = [...book.subjects, book.title].join(" ; ");
  const genre = GENRES.find(([pattern]) => pattern.test(text))?.[1] ?? "A story";
  // A dark genre leads with its dark moods, so "a dark tale of delight" never happens.
  const dark = /ghost|dark|gothic/i.test(genre);
  const moods = dark
    ? [...opening.moods].sort((a, b) => Number(DARK_MOODS.has(b)) - Number(DARK_MOODS.has(a)))
    : opening.moods;
  const themes = [...moods, ...opening.actions]
    .map((s) => THEMES[s])
    .filter((t): t is string => Boolean(t))
    .filter((t, i, all) => all.indexOf(t) === i)
    .slice(0, 2);
  lines.push(themes.length ? `${genre} of ${themes.join(" and ")}.` : `${genre} worth staying up for.`);
  return lines;
}

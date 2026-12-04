import jpeg from "jpeg-js";
import type { CatalogBook } from "@/lib/catalog/store";
import { db } from "@/lib/db/client";
import { forChildren } from "@/lib/recommend/children";
import { orderedFeed } from "@/lib/recommend/feed";
import { currentTheme } from "@/lib/themes/current";
import { ALL_THEMES, availableThemes } from "@/lib/themes/themes";
import { spendBudget } from "@/lib/usage/budget";
import { aiConfigured, paint, speak } from "./cloudflare";
import { agnesConfigured, paintWithAgnes } from "./agnes";
import { decodePng } from "./png";
import { spokenTitleLine } from "@/lib/covers/title";
import { TRAILER_VERSION } from "@/lib/trailers/build";
import { getTrailer } from "@/lib/trailers/store";

/**
 * AI cover paintings and trailer voice-over lines: made once, kept in the database, and
 * served to every reader after. Each piece of work spends a daily budget first; a reader
 * never waits for a painting (the designed cover shows until it exists).
 */

/** Covers are kept at this size: plenty for a 260 px wide cover on a sharp phone screen. */
const COVER_SIZE = 512;
const COVER_QUALITY = 72;

export async function storedCover(bookId: string): Promise<Uint8Array | null> {
  const client = await db();
  const row = (await client.execute({ sql: `SELECT image FROM ai_covers WHERE book_id = ?`, args: [bookId] })).rows[0];
  return row?.image ? new Uint8Array(row.image as ArrayBuffer) : null;
}

/** Shrinks RGBA pixels to at most `size` wide (averaging each output pixel's area) and saves a JPEG. */
export function shrinkPixels(
  image: { width: number; height: number; data: Uint8Array },
  size = COVER_SIZE,
  quality = COVER_QUALITY,
): Uint8Array {
  const scale = Math.max(1, image.width / size);
  const width = Math.round(image.width / scale);
  const height = Math.round(image.height / scale);
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor(y * scale);
    const y1 = Math.max(y0 + 1, Math.min(image.height, Math.floor((y + 1) * scale)));
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor(x * scale);
      const x1 = Math.max(x0 + 1, Math.min(image.width, Math.floor((x + 1) * scale)));
      const n = (y1 - y0) * (x1 - x0);
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let sy = y0; sy < y1; sy++)
          for (let sx = x0; sx < x1; sx++) sum += image.data[(sy * image.width + sx) * 4 + c]!;
        out[(y * width + x) * 4 + c] = sum / n;
      }
    }
  }
  return new Uint8Array(jpeg.encode({ data: out, width, height }, quality).data);
}

/** Shrinks a JPEG painting (Workers AI) to a smaller JPEG. */
export function shrinkJpeg(bytes: Uint8Array, size = COVER_SIZE, quality = COVER_QUALITY): Uint8Array {
  const image = jpeg.decode(bytes, { useTArray: true, maxMemoryUsageInMB: 64 });
  return shrinkPixels({ width: image.width, height: image.height, data: image.data }, size, quality);
}

/** Words that would tempt the model to paint lettering, and the book's own title and author. */
function sceneWords(book: CatalogBook): string {
  const banned = new Set(
    `${book.title} ${book.author}`
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length > 2),
  );
  const subjects = book.subjects
    .join("; ")
    .replace(/\([^)]*\)/g, "")
    .replace(/--/g, ",")
    .replace(/\b(fiction|juvenile|literature|translations?|english|american|stories|tales|novels?)\b/gi, "")
    .split(/[;,]/)
    .map((s) => s.trim())
    .filter(
      (s) =>
        s &&
        !s
          .toLowerCase()
          .split(/\s+/)
          .some((w) => banned.has(w)),
    )
    .slice(0, 6);
  return subjects.join(", ");
}

/**
 * The prompt for a cover painting. The title and author are set in the app's own type over
 * the painting, so they are left out here: image models misspell lettering.
 */
export function coverPrompt(book: CatalogBook): string {
  const scene = sceneWords(book) || "a mysterious story";
  const kids = forChildren(book);
  const style = kids
    ? "bright, friendly children's illustration, soft rounded shapes, cheerful colours, gentle and not scary"
    : genreStyle(book.subjects.join(" ; "));
  // "Book cover" invites lettering, so the prompt asks for a wordless scene.
  return `A wordless ${style}. The scene evokes: ${scene}. One clear subject, simple background, open sky or empty space at the top. The image contains absolutely no text: no letters, no words, no title, no captions, no signs, no signature, no watermark, no border.`;
}

/**
 * The painting's mood follows the book's kind, so a romance looks romantic and a comedy
 * playful, not every book gothic. The first match wins, so the kinds that set a book's look
 * most (horror, science fiction, comedy, mystery) come before romance, which many books
 * mention; the default is an atmospheric painting.
 */
const GENRE_STYLES: Array<[RegExp, string]> = [
  [
    /horror|ghost|vampire|supernatural|gothic|occult|haunted|terror/i,
    "eerie gothic painting, moonlight and deep shadows, cold blues with one warm glow, painterly",
  ],
  [
    /science fiction|space|future|robots|time travel/i,
    "luminous science-fiction painting, glowing light, deep blues and violets, sense of wonder",
  ],
  [
    /humor|humour|comic|satire|wit/i,
    "playful, whimsical painted illustration, bright cheerful colours, lively and funny mood",
  ],
  [/detective|mystery|crime|murder/i, "moody noir painting, lamplight and long shadows, muted tones, painterly"],
  [
    /fantasy|fairy|magic|legend|myth|folklore|dragon/i,
    "enchanted fantasy painting, magical glowing light, rich jewel colours, storybook wonder",
  ],
  [
    /sea|ship|pirate|adventure|voyage|explor/i,
    "adventurous painting, sweeping horizon, vivid sky and sea, sense of motion",
  ],
  [
    /love|romance|courtship|marriage/i,
    "romantic painting, warm golden light, soft blossom pinks and gentle colours, tender mood, painterly",
  ],
  [/war|battle|soldier/i, "dramatic historical painting, smoke and sunlight, earthy tones"],
  [/histor|biograph/i, "classic historical oil painting, period detail, warm natural light"],
  [
    /business|economics|commerce|success|money|finance/i,
    "clean modern editorial illustration, confident bright colours, sense of growth and ambition",
  ],
  [
    /conduct of life|self-help|self-culture|happiness|psychology|philosophy/i,
    "calm uplifting painting, soft sunrise light, open space, hopeful mood",
  ],
  [/poetry|poems/i, "dreamy lyrical painting, soft light and gentle colour, quiet beauty"],
];
function genreStyle(subjects: string): string {
  return (
    GENRE_STYLES.find(([re]) => re.test(subjects))?.[1] ??
    "atmospheric painted illustration, cinematic lighting, rich colours with one warm accent, painterly brush texture"
  );
}

const making = new Set<string>();

export type CoverResult = "made" | "exists" | "budget" | "skipped" | "failed";

/**
 * Paints and keeps a cover for the book, if the day's budget allows. Covers asked for by a
 * shelf paint at most two at a time per server, so a busy shelf cannot spend the day in a
 * moment; the daily job (`batch`) runs its own two.
 */
export async function makeCover(book: CatalogBook, { batch = false } = {}): Promise<CoverResult> {
  if (!aiConfigured() && !agnesConfigured()) return "budget";
  if (making.has(book.id) || (!batch && making.size >= 2)) return "skipped";
  making.add(book.id);
  try {
    if (await storedCover(book.id)) return "exists";
    const image = await paintCover(coverPrompt(book));
    if (!image) return aiConfigured() || agnesConfigured() ? "failed" : "budget";
    const client = await db();
    await client.execute({
      sql: `INSERT OR IGNORE INTO ai_covers (book_id, image, created_at) VALUES (?, ?, ?)`,
      args: [book.id, image, Date.now()],
    });
    return "made";
  } catch {
    return aiConfigured() || agnesConfigured() ? "failed" : "budget";
  } finally {
    making.delete(book.id);
  }
}

/**
 * Painters in turn, each within its own daily budget: Cloudflare Workers AI first, then Agnes
 * AI when Cloudflare is resting, refusing, or its budget is spent. Returns a small JPEG, or
 * null when neither can paint today.
 */
async function paintCover(prompt: string): Promise<Uint8Array | null> {
  if (aiConfigured() && (await spendBudget("aiCovers"))) {
    try {
      return shrinkJpeg(await paint(prompt));
    } catch {
      // A refused call rests Workers AI until tomorrow; Agnes paints instead.
    }
  }
  if (agnesConfigured() && (await spendBudget("agnesCovers"))) {
    try {
      return shrinkPixels(decodePng(await paintWithAgnes(prompt)));
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Paints, in the background, a few of the books a reader is being shown that have no painting
 * yet, so covers keep arriving every day as people browse, not only from the daily job. The
 * media index says which are painted (no database read); each painting is still checked by
 * key and drawn from the day's budgets, two at a time per server.
 */
const PAINT_PER_PAGE = 3;
export async function paintSoon(books: CatalogBook[]): Promise<void> {
  if (!aiConfigured() && !agnesConfigured()) return;
  // Loaded here, not at the top: the media index itself reads this module's speaker list.
  const { mediaIndex } = await import("./index");
  const painted = new Set((await mediaIndex()).covers);
  for (const book of books.filter((b) => !painted.has(b.id)).slice(0, PAINT_PER_PAGE)) {
    const result = await makeCover(book);
    if (result === "budget") return;
  }
}

/**
 * The books to paint, in the order readers meet them: the current theme's first books, then
 * kids' books, then the rest of every theme's feed. Books that already have a painting are
 * left out (looked up by primary key, a hundred at a time).
 */
export async function coverQueue(): Promise<CatalogBook[]> {
  const theme = await currentTheme();
  const ids = [theme.id, ...ALL_THEMES.map((t) => t.id).filter((id) => id !== theme.id)];
  const feeds = await Promise.all(ids.map((id) => orderedFeed(id).catch(() => [] as CatalogBook[])));
  const all = feeds.flat().filter((b) => b.status === "ready");
  const ordered = [...(feeds[0] ?? []).slice(0, 30), ...all.filter(forChildren), ...all];
  const seen = new Set<string>();
  const unique = ordered.filter((b) => !seen.has(b.id) && Boolean(seen.add(b.id)));
  const painted = new Set<string>();
  const client = await db();
  for (let i = 0; i < unique.length; i += 100) {
    const chunk = unique.slice(i, i + 100).map((b) => b.id);
    const rows = await client.execute({
      sql: `SELECT book_id FROM ai_covers WHERE book_id IN (${chunk.map(() => "?").join(",")})`,
      args: chunk,
    });
    rows.rows.forEach((r) => painted.add(String(r.book_id)));
  }
  return unique.filter((b) => !painted.has(b.id));
}

/** The narrator's voice for trailers on Workers AI: Deepgram Aura's "orion", a calm, deep reader. */
export const TRAILER_SPEAKER = "orion";

/**
 * Voices a trailer's voice-over may be kept in, in order of preference: the studio voice the
 * books are narrated in ("heart", Kokoro-82M, recorded ahead of time), Workers AI's narrator,
 * then "norman", the app's own natural voice (Piper), so a trailer and its book sound alike.
 */
export const RECORDED_SPEAKERS: readonly string[] = ["heart", TRAILER_SPEAKER, "norman"];

/** The lines a trailer's voice-over reads, in order: its beats, then the title and author. */
export function trailerVoiceLines(book: CatalogBook, beats: { text: string }[]): string[] {
  return [...beats.map((b) => b.text), spokenTitleLine(book.title, book.author)].map((t) => t.replace(/_/g, ""));
}

export const voiceKey = (bookId: string, index: number, speaker: string) =>
  `${bookId}:${TRAILER_VERSION}:${index}:${speaker}`;

export async function storedVoice(key: string): Promise<Uint8Array | null> {
  const client = await db();
  const row = (await client.execute({ sql: `SELECT audio FROM ai_voice WHERE key = ?`, args: [key] })).rows[0];
  return row?.audio ? new Uint8Array(row.audio as ArrayBuffer) : null;
}

/** Speaks and keeps one trailer line, if the day's budget allows. */
export async function makeVoice(key: string, text: string): Promise<Uint8Array | null> {
  if (!aiConfigured()) return null;
  const known = await storedVoice(key);
  if (known) return known;
  if (!(await spendBudget("aiVoiceLines"))) return null;
  try {
    const audio = await speak(text, TRAILER_SPEAKER);
    const client = await db();
    await client.execute({
      sql: `INSERT OR IGNORE INTO ai_voice (key, audio, created_at) VALUES (?, ?, ?)`,
      args: [key, audio, Date.now()],
    });
    return audio;
  } catch {
    return null;
  }
}

/**
 * Records a whole trailer's voice-over (every line and the title), or nothing: a trailer is
 * only voiced when all its lines can be made today, so it never changes voice halfway.
 * Returns how many lines were made.
 */
export async function voiceTrailer(book: CatalogBook): Promise<number | "budget" | "exists"> {
  const trailer = await getTrailer(book.id);
  if (!trailer) return 0;
  const lines = trailerVoiceLines(book, trailer.beats);
  // A trailer already recorded in full in another voice keeps it, so it never mixes voices.
  for (const speaker of RECORDED_SPEAKERS.filter((s) => s !== TRAILER_SPEAKER)) {
    const have = await Promise.all(lines.map((_, i) => storedVoice(voiceKey(book.id, i, speaker))));
    if (have.every(Boolean)) return "exists";
  }
  const keys = lines.map((_, i) => voiceKey(book.id, i, TRAILER_SPEAKER));
  const missing = (await Promise.all(keys.map(async (k, i) => ((await storedVoice(k)) ? null : i)))).filter(
    (i): i is number => i !== null,
  );
  if (missing.length === 0) return "exists";
  let made = 0;
  for (const i of missing) {
    const audio = await makeVoice(keys[i]!, lines[i]!);
    if (!audio) return "budget";
    made++;
  }
  return made;
}

/**
 * Voices whole trailers from the top of the feed of each theme in season (the books the hero
 * and first cards show), up to `count` new trailers or until the day's budget runs out.
 */
export async function voiceTopTrailers(count: number): Promise<string[]> {
  const done: string[] = [];
  const themes = availableThemes();
  const feeds = await Promise.all(themes.map((t) => orderedFeed(t.id).catch(() => [] as CatalogBook[])));
  // Alternate between themes, a few books deep, so each theme's hero gets a voiced trailer.
  const order: CatalogBook[] = [];
  for (let i = 0; i < 12; i++) for (const feed of feeds) if (feed[i]) order.push(feed[i]!);
  for (const book of order) {
    if (done.length >= count || !aiConfigured()) break;
    const result = await voiceTrailer(book).catch(() => 0);
    if (result === "budget") break;
    if (typeof result === "number" && result > 0) done.push(book.id);
  }
  return done;
}

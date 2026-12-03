import jpeg from "jpeg-js";
import type { CatalogBook } from "@/lib/catalog/store";
import { db } from "@/lib/db/client";
import { forChildren } from "@/lib/recommend/children";
import { spendBudget } from "@/lib/usage/budget";
import { aiConfigured, paint, speak } from "./cloudflare";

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

/** Halves the painting with a box filter and saves it as a smaller JPEG. */
export function shrinkJpeg(bytes: Uint8Array, size = COVER_SIZE, quality = COVER_QUALITY): Uint8Array {
  const image = jpeg.decode(bytes, { useTArray: true, maxMemoryUsageInMB: 64 });
  const scale = Math.max(1, Math.floor(image.width / size));
  const width = Math.floor(image.width / scale);
  const height = Math.floor(image.height / scale);
  const out = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        for (let dy = 0; dy < scale; dy++)
          for (let dx = 0; dx < scale; dx++)
            sum += image.data[((y * scale + dy) * image.width + x * scale + dx) * 4 + c]!;
        out[(y * width + x) * 4 + c] = sum / (scale * scale);
      }
  return new Uint8Array(jpeg.encode({ data: out, width, height }, quality).data);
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
    : "atmospheric painted illustration, cinematic lighting, rich muted colours with one warm accent, painterly brush texture";
  // "Book cover" invites lettering, so the prompt asks for a wordless scene.
  return `A wordless ${style}. The scene evokes: ${scene}. One clear subject, simple background, open sky or empty space at the top. The image contains absolutely no text: no letters, no words, no title, no captions, no signs, no signature, no watermark, no border.`;
}

const making = new Set<string>();

/** Paints and keeps a cover for the book, if the day's budget allows. */
export async function makeCover(book: CatalogBook): Promise<boolean> {
  if (!aiConfigured() || making.has(book.id)) return false;
  // Never more than two paintings at once from one server, so a busy shelf cannot spend the
  // whole day's budget in a moment.
  if (making.size >= 2) return false;
  making.add(book.id);
  try {
    if (await storedCover(book.id)) return true;
    if (!(await spendBudget("aiCovers"))) return false;
    const image = shrinkJpeg(await paint(coverPrompt(book)));
    const client = await db();
    await client.execute({
      sql: `INSERT OR IGNORE INTO ai_covers (book_id, image, created_at) VALUES (?, ?, ?)`,
      args: [book.id, image, Date.now()],
    });
    return true;
  } catch {
    return false;
  } finally {
    making.delete(book.id);
  }
}

/** The narrator's voice for trailers on Workers AI: Deepgram Aura's "orion", a calm, deep reader. */
export const TRAILER_SPEAKER = "orion";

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

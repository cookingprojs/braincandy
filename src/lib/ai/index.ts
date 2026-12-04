import { db } from "@/lib/db/client";
import { TRAILER_VERSION } from "@/lib/trailers/build";
import { getTrailer } from "@/lib/trailers/store";
import { TRAILER_SPEAKER } from "./media";

/**
 * Which books have an AI cover painting, and which trailers have every line of their
 * voice-over recorded, so pages ask only for what exists and a trailer never changes voice
 * halfway. Kept for five minutes per server, so a page view costs no database read.
 */
const KEEP_MS = 5 * 60_000;
let cached: { at: number; value: Promise<MediaIndex> } | null = null;

export interface MediaIndex {
  covers: string[];
  voiced: string[];
}

async function load(): Promise<MediaIndex> {
  const client = await db();
  const covers = (await client.execute(`SELECT book_id FROM ai_covers`)).rows.map((r) => String(r.book_id));
  // Voice lines are few (a handful a day), so counting them per book is cheap.
  const keys = (await client.execute(`SELECT key FROM ai_voice`)).rows.map((r) => String(r.key));
  const lines = new Map<string, Set<number>>();
  for (const key of keys) {
    // `${bookId}:${version}:${index}:${speaker}`
    const parts = key.split(":");
    const speaker = parts.pop();
    const index = parts.pop();
    const version = parts.pop();
    const bookId = parts.join(":");
    if (Number(version) !== TRAILER_VERSION || speaker !== TRAILER_SPEAKER) continue;
    const set = lines.get(bookId) ?? new Set<number>();
    set.add(Number(index));
    lines.set(bookId, set);
  }
  const voiced: string[] = [];
  for (const [bookId, have] of lines) {
    const trailer = await getTrailer(bookId).catch(() => null);
    // Every beat plus the title line.
    const needed = trailer ? trailer.beats.length + 1 : Infinity;
    if (have.size >= needed) voiced.push(bookId);
  }
  return { covers, voiced };
}

export function mediaIndex(): Promise<MediaIndex> {
  if (!cached || Date.now() - cached.at > KEEP_MS) {
    const value = load().catch(() => ({ covers: [], voiced: [] }));
    cached = { at: Date.now(), value };
  }
  return cached.value;
}

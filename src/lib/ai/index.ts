import { db } from "@/lib/db/client";
import { TRAILER_VERSION } from "@/lib/trailers/build";
import { getTrailer } from "@/lib/trailers/store";
import { RECORDED_SPEAKERS } from "./media";
import { narratedBooks } from "./narration";

/**
 * Which books have an AI cover painting, and which trailers have every line of their
 * voice-over recorded in one voice, so pages ask only for what exists and a trailer never
 * changes voice halfway. Kept for five minutes per server, so a page view costs no database read.
 */
const KEEP_MS = 5 * 60_000;
let cached: { at: number; value: Promise<Loaded> } | null = null;

export interface MediaIndex {
  covers: string[];
  voiced: string[];
  /** Books with studio narration, and the chapters it covers. */
  narrated: Record<string, number[]>;
}

interface Loaded {
  index: MediaIndex;
  /** The voice each fully recorded trailer is recorded in. */
  speakers: Map<string, string>;
}

async function load(): Promise<Loaded> {
  const client = await db();
  const covers = (await client.execute(`SELECT book_id FROM ai_covers`)).rows.map((r) => String(r.book_id));
  // Voice lines are few (a handful a day), so counting them per book is cheap.
  const keys = (await client.execute(`SELECT key FROM ai_voice`)).rows.map((r) => String(r.key));
  const lines = new Map<string, Map<string, Set<number>>>();
  for (const key of keys) {
    // `${bookId}:${version}:${index}:${speaker}`
    const parts = key.split(":");
    const speaker = parts.pop() ?? "";
    const index = parts.pop();
    const version = parts.pop();
    const bookId = parts.join(":");
    if (Number(version) !== TRAILER_VERSION || !RECORDED_SPEAKERS.includes(speaker)) continue;
    const bySpeaker = lines.get(bookId) ?? new Map<string, Set<number>>();
    const set = bySpeaker.get(speaker) ?? new Set<number>();
    set.add(Number(index));
    bySpeaker.set(speaker, set);
    lines.set(bookId, bySpeaker);
  }
  const speakers = new Map<string, string>();
  for (const [bookId, bySpeaker] of lines) {
    const trailer = await getTrailer(bookId).catch(() => null);
    // Every beat plus the title line, all in one voice.
    const needed = trailer ? trailer.beats.length + 1 : Infinity;
    const speaker = RECORDED_SPEAKERS.find((s) => (bySpeaker.get(s)?.size ?? 0) >= needed);
    if (speaker) speakers.set(bookId, speaker);
  }
  const narrated = await narratedBooks().catch(() => ({}));
  return { index: { covers, voiced: [...speakers.keys()], narrated }, speakers };
}

function loaded(): Promise<Loaded> {
  if (!cached || Date.now() - cached.at > KEEP_MS) {
    const value = load().catch(() => ({
      index: { covers: [], voiced: [], narrated: {} },
      speakers: new Map<string, string>(),
    }));
    cached = { at: Date.now(), value };
  }
  return cached.value;
}

export async function mediaIndex(): Promise<MediaIndex> {
  return (await loaded()).index;
}

/** The voice a trailer is fully recorded in, or null when it is not. */
export async function recordedSpeaker(bookId: string): Promise<string | null> {
  return (await loaded()).speakers.get(bookId) ?? null;
}

import { db } from "@/lib/db/client";

/**
 * Studio narration: a book's first chapters read by a studio-quality voice (Kokoro-82M,
 * Apache-2.0), recorded once ahead of time one sentence per clip and kept in the database,
 * so it plays at once on any device and costs the phone nothing to make.
 */
export const narrationRowKey = (bookId: string, voice: string, key: string) => `${bookId}:${voice}:${key}`;

export async function storedNarration(bookId: string, voice: string, key: string): Promise<Uint8Array | null> {
  const client = await db();
  const row = (
    await client.execute({
      sql: `SELECT audio FROM narration WHERE key = ?`,
      args: [narrationRowKey(bookId, voice, key)],
    })
  ).rows[0];
  return row?.audio ? new Uint8Array(row.audio as ArrayBuffer) : null;
}

/** Books with studio narration and the chapters it covers (a handful of rows). */
export async function narratedBooks(): Promise<Record<string, number[]>> {
  const client = await db();
  const rows = (await client.execute(`SELECT book_id, chapters FROM narration_books`)).rows;
  const out: Record<string, number[]> = {};
  for (const r of rows) {
    try {
      const chapters = JSON.parse(String(r.chapters)) as unknown;
      if (Array.isArray(chapters)) out[String(r.book_id)] = chapters.filter((c): c is number => Number.isInteger(c));
    } catch {
      // A broken row is left out.
    }
  }
  return out;
}

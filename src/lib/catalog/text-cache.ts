import { db } from "@/lib/db/client";
import type { Chapter } from "@/lib/content/types";

/**
 * Short-term cache of parsed book text for recently read books.
 * It is trimmed to MAX_BOOKS (least recently read first), so the app never keeps a copy of
 * the catalog. A small in-memory layer avoids re-reading the database for active readers.
 */
const MAX_BOOKS = Number(process.env.TEXT_CACHE_MAX_BOOKS ?? 300);
const MEMORY_BOOKS = 12;
const memory = new Map<string, Chapter[]>();

function remember(bookId: string, chapters: Chapter[]): void {
  memory.delete(bookId);
  memory.set(bookId, chapters);
  while (memory.size > MEMORY_BOOKS) memory.delete(memory.keys().next().value!);
}

export async function getCachedText(bookId: string): Promise<Chapter[] | null> {
  const hit = memory.get(bookId);
  if (hit) {
    remember(bookId, hit);
    return hit;
  }
  const client = await db();
  const row = (await client.execute({ sql: `SELECT chapters FROM text_cache WHERE book_id = ?`, args: [bookId] }))
    .rows[0];
  if (!row) return null;
  await client.execute({ sql: `UPDATE text_cache SET used_at = ? WHERE book_id = ?`, args: [Date.now(), bookId] });
  const chapters = JSON.parse(String(row.chapters)) as Chapter[];
  remember(bookId, chapters);
  return chapters;
}

export async function putCachedText(bookId: string, chapters: Chapter[]): Promise<void> {
  remember(bookId, chapters);
  const client = await db();
  const now = Date.now();
  await client.batch(
    [
      {
        sql: `INSERT INTO text_cache (book_id, chapters, fetched_at, used_at) VALUES (?, ?, ?, ?)
              ON CONFLICT(book_id) DO UPDATE SET chapters = excluded.chapters, fetched_at = excluded.fetched_at, used_at = excluded.used_at`,
        args: [bookId, JSON.stringify(chapters), now, now],
      },
      {
        sql: `DELETE FROM text_cache WHERE book_id IN (SELECT book_id FROM text_cache ORDER BY used_at DESC LIMIT -1 OFFSET ?)`,
        args: [MAX_BOOKS],
      },
    ],
    "write",
  );
}

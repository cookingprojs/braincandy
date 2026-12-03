import { getChapters } from "@/lib/catalog/service";
import { getCatalogBook } from "@/lib/catalog/store";
import { db } from "@/lib/db/client";
import { buildTrailer, TRAILER_VERSION, type TrailerData } from "./build";

/**
 * Trailers are built once per book and stored (one row each), so later views cost one
 * indexed read. A stored trailer is rebuilt only when the trailer format version changes.
 */

export async function getTrailer(bookId: string): Promise<TrailerData | null> {
  const client = await db();
  const row = (await client.execute({ sql: `SELECT data FROM trailers WHERE book_id = ?`, args: [bookId] })).rows[0];
  if (row) {
    const stored = JSON.parse(String(row.data)) as TrailerData;
    if (stored.version === TRAILER_VERSION) return stored;
  }

  const book = await getCatalogBook(bookId);
  if (!book || book.status !== "ready") return null;
  const chapters = await getChapters(bookId);
  if (!chapters) return null;

  const trailer = buildTrailer(book, chapters);
  await client.execute({
    sql: `INSERT INTO trailers (book_id, data, created_at) VALUES (?, ?, ?)
          ON CONFLICT(book_id) DO UPDATE SET data = excluded.data, created_at = excluded.created_at`,
    args: [bookId, JSON.stringify(trailer), Date.now()],
  });
  return trailer;
}

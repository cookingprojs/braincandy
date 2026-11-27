import type { Row } from "@libsql/client";
import { db } from "@/lib/db/client";
import type { BookFormat } from "@/lib/content/types";
import type { SourceBook } from "@/lib/sources/types";
import { ensureStarterShelf } from "./starter-shelf";

export type BookStatus = "candidate" | "ready" | "rejected";

export interface CatalogBook extends SourceBook {
  status: BookStatus;
  wordCount: number;
  chapterCount: number;
  publisherId: string | null;
  pageCount: number | null;
  themeId: string | null;
}

function parseList<T>(value: unknown, fallback: T[]): T[] {
  if (typeof value !== "string") return fallback;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function toBook(row: Row): CatalogBook {
  return {
    id: String(row.id),
    source: String(row.source),
    sourceRef: String(row.source_ref),
    sourceUrl: String(row.source_url),
    license: String(row.license),
    title: String(row.title),
    author: String(row.author),
    description: String(row.description ?? ""),
    subjects: parseList<string>(row.subjects, []),
    language: String(row.language ?? "en"),
    popularity: Number(row.popularity ?? 0),
    priceCents: Number(row.price_cents ?? 0),
    formats: parseList<BookFormat>(row.formats, ["digital"]),
    status: String(row.status) as BookStatus,
    wordCount: Number(row.word_count ?? 0),
    chapterCount: Number(row.chapter_count ?? 0),
    publisherId: row.publisher_id ? String(row.publisher_id) : null,
    pageCount: row.page_count == null ? null : Number(row.page_count),
    themeId: row.theme_id ? String(row.theme_id) : null,
  };
}

/** Records books found by discovery. Existing records are left unchanged. */
export async function addCandidates(books: SourceBook[], themeId: string): Promise<void> {
  if (books.length === 0) return;
  const client = await db();
  await client.batch(
    books.map((book) => ({
      sql: `INSERT OR IGNORE INTO books (id, source, source_ref, source_url, license, title, author, description, subjects, language, popularity, price_cents, formats, theme_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        book.id,
        book.source,
        book.sourceRef,
        book.sourceUrl,
        book.license,
        book.title,
        book.author,
        book.description,
        JSON.stringify(book.subjects),
        book.language,
        book.popularity,
        book.priceCents,
        JSON.stringify(book.formats),
        themeId,
        Date.now(),
      ],
    })),
    "write",
  );
}

export async function markReady(book: SourceBook, counts: { wordCount: number; chapterCount: number }): Promise<void> {
  const client = await db();
  await addToSearchIndex([{ id: book.id, title: book.title, author: book.author }]);
  await client.execute({
    sql: `UPDATE books SET status = 'ready', source_ref = ?, description = ?, popularity = ?, word_count = ?, chapter_count = ?, reject_reason = NULL, checked_at = ? WHERE id = ?`,
    args: [
      book.sourceRef,
      book.description,
      book.popularity,
      counts.wordCount,
      counts.chapterCount,
      Date.now(),
      book.id,
    ],
  });
}

export async function markRejected(bookId: string, reason: string): Promise<void> {
  const client = await db();
  await client.execute({
    sql: `UPDATE books SET status = 'rejected', reject_reason = ?, checked_at = ? WHERE id = ?`,
    args: [reason, Date.now(), bookId],
  });
}

/** Adds books that passed their checks to the full-text search index (one row each). */
export async function addToSearchIndex(books: Array<{ id: string; title: string; author: string }>): Promise<void> {
  if (books.length === 0) return;
  const client = await db();
  await client.batch(
    books.flatMap((b) => [
      { sql: `DELETE FROM books_fts WHERE id = ?`, args: [b.id] },
      { sql: `INSERT INTO books_fts (id, title, author) VALUES (?, ?, ?)`, args: [b.id, b.title, b.author] },
    ]),
    "write",
  );
}

/**
 * Fills the book search index from books checked before the index existed. Runs only when
 * the index is empty, so it costs one small read on every later call.
 */
export async function ensureBooksSearchIndex(): Promise<void> {
  const client = await db();
  if ((await client.execute(`SELECT id FROM books_fts LIMIT 1`)).rows.length > 0) return;
  await client.execute(
    `INSERT INTO books_fts (id, title, author) SELECT id, title, author FROM books WHERE status = 'ready'`,
  );
}

/** Records a failed attempt caused by a temporary problem, so the book moves down the queue. */
export async function markAttempt(bookId: string): Promise<void> {
  const client = await db();
  await client.execute({ sql: `UPDATE books SET attempts = attempts + 1 WHERE id = ?`, args: [bookId] });
}

export async function getCatalogBook(bookId: string): Promise<CatalogBook | null> {
  await ensureStarterShelf();
  const client = await db();
  const row = (await client.execute({ sql: `SELECT * FROM books WHERE id = ?`, args: [bookId] })).rows[0];
  return row ? toBook(row) : null;
}

export async function listCandidates(themeId: string, source: string, limit: number): Promise<CatalogBook[]> {
  const client = await db();
  const result = await client.execute({
    sql: `SELECT * FROM books WHERE status = 'candidate' AND theme_id = ? AND source = ? ORDER BY attempts ASC, popularity DESC, created_at ASC LIMIT ?`,
    args: [themeId, source, limit],
  });
  return result.rows.map(toBook);
}

export async function countReady(themeId: string): Promise<number> {
  const client = await db();
  const row = (
    await client.execute({
      sql: `SELECT COUNT(*) AS n FROM books WHERE status = 'ready' AND theme_id = ?`,
      args: [themeId],
    })
  ).rows[0];
  return Number(row?.n ?? 0);
}

export async function listReady(options: { themeId?: string; limit: number; offset?: number }): Promise<CatalogBook[]> {
  await ensureStarterShelf(options.themeId);
  const client = await db();
  const where = options.themeId ? `status = 'ready' AND theme_id = ?` : `status = 'ready'`;
  const args = options.themeId
    ? [options.themeId, options.limit, options.offset ?? 0]
    : [options.limit, options.offset ?? 0];
  const result = await client.execute({
    sql: `SELECT * FROM books WHERE ${where} ORDER BY popularity DESC, id LIMIT ? OFFSET ?`,
    args,
  });
  return result.rows.map(toBook);
}

export async function getBooksByIds(ids: string[]): Promise<CatalogBook[]> {
  if (ids.length === 0) return [];
  const client = await db();
  const result = await client.execute({
    sql: `SELECT * FROM books WHERE id IN (${ids.map(() => "?").join(",")})`,
    args: ids,
  });
  const byId = new Map(result.rows.map((row) => [String(row.id), toBook(row)]));
  return ids.map((id) => byId.get(id)).filter((b): b is CatalogBook => Boolean(b));
}

/** A source that ran out of results is asked again after this long, in case it has new books. */
const EXHAUSTED_RETRY_MS = 24 * 60 * 60 * 1000;

export async function getCursor(
  source: string,
  themeId: string,
): Promise<{ cursor: string | null; exhausted: boolean }> {
  const client = await db();
  const row = (
    await client.execute({
      sql: `SELECT cursor, exhausted_at FROM discover_cursors WHERE source = ? AND theme_id = ?`,
      args: [source, themeId],
    })
  ).rows[0];
  const exhaustedAt = row?.exhausted_at == null ? null : Number(row.exhausted_at);
  if (exhaustedAt !== null && Date.now() - exhaustedAt > EXHAUSTED_RETRY_MS) return { cursor: null, exhausted: false };
  return { cursor: row?.cursor ? String(row.cursor) : null, exhausted: exhaustedAt !== null };
}

export async function setCursor(source: string, themeId: string, cursor: string | null): Promise<void> {
  const client = await db();
  await client.execute({
    sql: `INSERT INTO discover_cursors (source, theme_id, cursor, exhausted_at) VALUES (?, ?, ?, ?)
          ON CONFLICT(source, theme_id) DO UPDATE SET cursor = excluded.cursor, exhausted_at = excluded.exhausted_at`,
    args: [source, themeId, cursor, cursor === null ? Date.now() : null],
  });
}

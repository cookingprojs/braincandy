import { db } from "@/lib/db/client";
import type { CatalogEntry } from "./catalog";

/**
 * Database copy of the Gutenberg catalog index (titles, authors, subjects; no book text),
 * so discovery does not download the 5 MB index on every server start.
 * It is refreshed at most once a day.
 */
const REFRESH_MS = 24 * 60 * 60 * 1000;
const STATE_KEY = "gutenberg_index_refreshed_at";
const BATCH = 500;
/** The catalog has about 78,000 texts. Far fewer means the download was incomplete. */
const MIN_PLAUSIBLE_ENTRIES = 50_000;

export async function indexRefreshedAt(): Promise<number | null> {
  const client = await db();
  const row = (await client.execute({ sql: `SELECT value FROM source_state WHERE key = ?`, args: [STATE_KEY] }))
    .rows[0];
  return row ? Number(row.value) : null;
}

export async function indexIsStale(): Promise<boolean> {
  const at = await indexRefreshedAt();
  return at === null || Date.now() - at > REFRESH_MS;
}

export async function saveIndex(entries: CatalogEntry[]): Promise<void> {
  if (entries.length < MIN_PLAUSIBLE_ENTRIES) {
    throw new Error(`Gutenberg catalog looks incomplete (${entries.length} entries); keeping the previous index.`);
  }
  const client = await db();
  for (let start = 0; start < entries.length; start += BATCH) {
    await client.batch(
      entries.slice(start, start + BATCH).map((e) => ({
        sql: `INSERT INTO gutenberg_index (ebook_number, title, author, language, subjects) VALUES (?, ?, ?, ?, ?)
              ON CONFLICT(ebook_number) DO UPDATE SET title = excluded.title, author = excluded.author, language = excluded.language, subjects = excluded.subjects`,
        args: [e.ebookNumber, e.title, e.author, e.language, e.subjects.join(" ; ")],
      })),
      "write",
    );
  }
  await client.execute({
    sql: `INSERT INTO source_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [STATE_KEY, String(Date.now())],
  });
}

/** Escapes a value for use inside a LIKE pattern with ESCAPE '\\'. */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
}

/** Finds English entries whose title or author contains the text. Empty if the index is not loaded. */
export async function searchIndex(text: string, limit: number): Promise<CatalogEntry[]> {
  const client = await db();
  const pattern = likePattern(text);
  const result = await client.execute({
    sql: `SELECT ebook_number, title, author, language, subjects FROM gutenberg_index
          WHERE language = 'en' AND (title LIKE ? ESCAPE '\\' OR author LIKE ? ESCAPE '\\')
          ORDER BY (title LIKE ? ESCAPE '\\') DESC, ebook_number ASC LIMIT ?`,
    args: [pattern, pattern, likePattern(text).slice(1), limit],
  });
  return result.rows.map((row) => ({
    ebookNumber: Number(row.ebook_number),
    title: String(row.title),
    author: String(row.author),
    language: String(row.language),
    subjects: String(row.subjects).split(" ; ").filter(Boolean),
  }));
}

/**
 * Finds English entries whose subjects mention any tag. Entries matching more tags come
 * first; older ebook numbers break ties because they are mostly the well-known classics.
 */
export async function queryIndex(tags: string[], offset: number, limit: number): Promise<CatalogEntry[]> {
  if (tags.length === 0) return [];
  const client = await db();
  const score = tags.map(() => `(subjects LIKE ?)`).join(" + ");
  const likeArgs = tags.map((t) => `%${t}%`);
  const result = await client.execute({
    sql: `SELECT ebook_number, title, author, language, subjects, (${score}) AS score
          FROM gutenberg_index WHERE language = 'en' AND (${score}) > 0
          ORDER BY score DESC, ebook_number ASC LIMIT ? OFFSET ?`,
    args: [...likeArgs, ...likeArgs, limit, offset],
  });
  return result.rows.map((row) => ({
    ebookNumber: Number(row.ebook_number),
    title: String(row.title),
    author: String(row.author),
    language: String(row.language),
    subjects: String(row.subjects).split(" ; ").filter(Boolean),
  }));
}

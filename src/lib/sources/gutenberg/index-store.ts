import { db } from "@/lib/db/client";
import type { CatalogEntry } from "./catalog";

/**
 * Database copy of the Gutenberg catalog index (titles, authors, subjects; no book text).
 *
 * Cost rules (the database charges for every row a query scans, and for every row written):
 * - Lookups go through the `gutenberg_fts` full-text index, which reads only matching rows.
 *   Nothing scans the whole 78,000-row table.
 * - A refresh only inserts books that are new since the last refresh, and runs weekly.
 */
const REFRESH_MS = 7 * 24 * 60 * 60 * 1000;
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

/**
 * Adds catalog entries that are not stored yet. Existing entries are left alone, so a
 * refresh writes only new books. English entries are also added to the search index.
 */
export async function saveIndex(entries: CatalogEntry[]): Promise<number> {
  if (entries.length < MIN_PLAUSIBLE_ENTRIES) {
    throw new Error(`Gutenberg catalog looks incomplete (${entries.length} entries); keeping the previous index.`);
  }
  const client = await db();
  const newest = Number(
    (await client.execute(`SELECT IFNULL(MAX(ebook_number), 0) AS n FROM gutenberg_index`)).rows[0]?.n ?? 0,
  );
  const fresh = entries.filter((e) => e.ebookNumber > newest);

  for (let start = 0; start < fresh.length; start += BATCH) {
    const slice = fresh.slice(start, start + BATCH);
    await client.batch(
      slice.flatMap((e) => {
        const subjects = e.subjects.join(" ; ");
        const row = {
          sql: `INSERT OR IGNORE INTO gutenberg_index (ebook_number, title, author, language, subjects) VALUES (?, ?, ?, ?, ?)`,
          args: [e.ebookNumber, e.title, e.author, e.language, subjects],
        };
        if (e.language !== "en") return [row];
        return [
          row,
          {
            sql: `INSERT INTO gutenberg_fts (rowid, title, author, subjects) VALUES (?, ?, ?, ?)`,
            args: [e.ebookNumber, e.title, e.author, subjects],
          },
        ];
      }),
      "write",
    );
  }
  await client.execute({
    sql: `INSERT INTO source_state (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    args: [STATE_KEY, String(Date.now())],
  });
  return fresh.length;
}

/**
 * Builds the search index from stored entries once, for databases created before the
 * index existed. Does nothing when the index already has entries.
 */
export async function ensureSearchIndex(): Promise<void> {
  const client = await db();
  const hasRows = (await client.execute(`SELECT rowid FROM gutenberg_fts LIMIT 1`)).rows.length > 0;
  if (hasRows) return;
  await client.execute(
    `INSERT INTO gutenberg_fts (rowid, title, author, subjects)
     SELECT ebook_number, title, author, subjects FROM gutenberg_index WHERE language = 'en'`,
  );
}

/** Escapes a value for use inside a LIKE pattern with ESCAPE '\\'. */
export function likePattern(text: string): string {
  return `%${text.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
}

/**
 * Turns reader input into a safe full-text query: each word becomes a quoted prefix term,
 * so punctuation and search operators in the input have no special meaning.
 */
export function ftsQuery(text: string): string | null {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .slice(0, 8);
  return words.length > 0 ? words.map((w) => `"${w}"*`).join(" ") : null;
}

/** Theme tags as a full-text query on subjects: any tag may match. */
export function tagQuery(tags: string[]): string | null {
  const phrases = tags
    .map((t) =>
      t
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .trim(),
    )
    .filter(Boolean)
    .map((t) => `"${t}"`);
  return phrases.length > 0 ? `subjects : (${phrases.join(" OR ")})` : null;
}

async function entriesByNumber(numbers: number[]): Promise<CatalogEntry[]> {
  if (numbers.length === 0) return [];
  const client = await db();
  const result = await client.execute({
    sql: `SELECT ebook_number, title, author, language, subjects FROM gutenberg_index WHERE ebook_number IN (${numbers.map(() => "?").join(",")})`,
    args: numbers,
  });
  const byNumber = new Map(
    result.rows.map((row) => [
      Number(row.ebook_number),
      {
        ebookNumber: Number(row.ebook_number),
        title: String(row.title),
        author: String(row.author),
        language: String(row.language),
        subjects: String(row.subjects).split(" ; ").filter(Boolean),
      },
    ]),
  );
  return numbers.map((n) => byNumber.get(n)).filter((e): e is CatalogEntry => Boolean(e));
}

/** Finds English entries whose title or author matches the words, best matches first. */
export async function searchIndex(text: string, limit: number): Promise<CatalogEntry[]> {
  const query = ftsQuery(text);
  if (!query) return [];
  const client = await db();
  const result = await client.execute({
    sql: `SELECT rowid FROM gutenberg_fts WHERE gutenberg_fts MATCH ? ORDER BY bm25(gutenberg_fts, 10.0, 5.0, 0.0) LIMIT ?`,
    args: [`{title author} : (${query})`, limit],
  });
  return entriesByNumber(result.rows.map((r) => Number(r.rowid)));
}

/**
 * Finds English entries whose subjects mention any tag. Older ebook numbers come first,
 * because they are mostly the well-known classics.
 */
export async function queryIndex(tags: string[], offset: number, limit: number): Promise<CatalogEntry[]> {
  const query = tagQuery(tags);
  if (!query) return [];
  const client = await db();
  const result = await client.execute({
    sql: `SELECT rowid FROM gutenberg_fts WHERE gutenberg_fts MATCH ? ORDER BY rowid LIMIT ? OFFSET ?`,
    args: [query, limit, offset],
  });
  return entriesByNumber(result.rows.map((r) => Number(r.rowid)));
}

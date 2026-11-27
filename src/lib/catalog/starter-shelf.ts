import { db } from "@/lib/db/client";
import shelf from "./starter-shelf.json";

/** A verified catalog record shipped with the app. Metadata only, never book text. */
export interface StarterBook {
  id: string;
  source: string;
  sourceRef: string;
  sourceUrl: string;
  license: string;
  title: string;
  author: string;
  description: string;
  subjects: string[];
  language: string;
  popularity: number;
  wordCount: number;
  chapterCount: number;
}

export interface StarterShelves {
  /** Verified books per theme id. */
  shelves: Record<string, StarterBook[]>;
}

const STARTER: StarterShelves = shelf;
const loaded = new Map<string, Promise<void>>();

async function loadShelf(themeId: string, books: StarterBook[]): Promise<void> {
  const client = await db();
  const row = (
    await client.execute({
      sql: `SELECT COUNT(*) AS n FROM books WHERE status = 'ready' AND theme_id = ?`,
      args: [themeId],
    })
  ).rows[0];
  if (Number(row?.n ?? 0) > 0 || books.length === 0) return;
  const now = Date.now();
  await client.batch(
    books.map((b) => ({
      sql: `INSERT OR IGNORE INTO books (id, source, source_ref, source_url, license, title, author, description, subjects, language, popularity, price_cents, formats, word_count, chapter_count, theme_id, status, checked_at, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, '["digital","physical"]', ?, ?, ?, 'ready', ?, ?)`,
      args: [
        b.id,
        b.source,
        b.sourceRef,
        b.sourceUrl,
        b.license,
        b.title,
        b.author,
        b.description,
        JSON.stringify(b.subjects),
        b.language,
        b.popularity,
        b.wordCount,
        b.chapterCount,
        themeId,
        now,
        now,
      ],
    })),
    "write",
  );
  // Index the shelf for search: one row per book, written once per new database.
  await client.batch(
    books.map((b) => ({
      sql: `INSERT INTO books_fts (id, title, author) VALUES (?, ?, ?)`,
      args: [b.id, b.title, b.author],
    })),
    "write",
  );
}

/**
 * Makes sure a new database has the starter shelf for a theme (or every theme), so the
 * first visitor sees books at once. Runs once per theme per server; existing records stay.
 */
export function ensureStarterShelf(themeId?: string): Promise<void> {
  const ids = themeId ? [themeId] : Object.keys(STARTER.shelves);
  return Promise.all(
    ids.map((id) => {
      let job = loaded.get(id);
      if (!job) {
        job = loadShelf(id, STARTER.shelves[id] ?? []).catch((error: unknown) => {
          loaded.delete(id);
          throw error;
        });
        loaded.set(id, job);
      }
      return job;
    }),
  ).then(() => undefined);
}

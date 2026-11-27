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

const STARTER: { themeId: string; books: StarterBook[] } = shelf;
let loaded: Promise<void> | null = null;

/**
 * Makes sure a new database has the starter shelf, so the first visitor sees books at once
 * instead of waiting for library checks. Runs once per server. Existing records are kept.
 */
export function ensureStarterShelf(): Promise<void> {
  loaded ??= (async () => {
    const client = await db();
    const row = (await client.execute({ sql: `SELECT COUNT(*) AS n FROM books WHERE status = 'ready'`, args: [] }))
      .rows[0];
    if (Number(row?.n ?? 0) > 0 || STARTER.books.length === 0) return;
    const now = Date.now();
    await client.batch(
      STARTER.books.map((b) => ({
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
          STARTER.themeId,
          now,
          now,
        ],
      })),
      "write",
    );
  })().catch((error: unknown) => {
    loaded = null;
    throw error;
  });
  return loaded;
}

/**
 * Changes to tables that already exist in deployed databases. `CREATE TABLE IF NOT EXISTS`
 * in the schema cannot add columns to an existing table, so those changes live here. Each
 * migration runs once per database and is recorded in `schema_migrations`.
 * Never edit a migration after it has shipped; add a new one.
 */
export interface Migration {
  id: string;
  statements: string[];
}

export const MIGRATIONS: Migration[] = [
  {
    id: "2026-11-27-community-counters",
    statements: [
      // Stored counters, so showing a count never scans the likes or comments tables.
      `ALTER TABLE books ADD COLUMN like_count INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE books ADD COLUMN comment_count INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE comments ADD COLUMN like_count INTEGER NOT NULL DEFAULT 0`,
      `ALTER TABLE comments ADD COLUMN report_count INTEGER NOT NULL DEFAULT 0`,
      `CREATE INDEX IF NOT EXISTS comments_thread ON comments(book_id, parent_id, created_at)`,
    ],
  },
  {
    id: "2026-12-03-comment-crown",
    // Readers who reached the Candy Crown show a crown next to their name.
    statements: [`ALTER TABLE comments ADD COLUMN crown INTEGER NOT NULL DEFAULT 0`],
  },
  {
    id: "2026-12-03-diagnostics",
    // Device diagnostics a reader chooses to send (voice and translation events, no personal data).
    statements: [
      `CREATE TABLE IF NOT EXISTS diagnostics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        at INTEGER NOT NULL,
        session TEXT NOT NULL,
        event TEXT NOT NULL,
        detail TEXT NOT NULL
      )`,
    ],
  },
  {
    id: "2026-12-03-ai-media",
    // Cover paintings and trailer voice-over lines made once with Cloudflare Workers AI and
    // kept, so every reader after the first gets them without new work. Read by primary key.
    statements: [
      `CREATE TABLE IF NOT EXISTS ai_covers (
        book_id TEXT PRIMARY KEY,
        image BLOB NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS ai_voice (
        key TEXT PRIMARY KEY,
        audio BLOB NOT NULL,
        created_at INTEGER NOT NULL
      )`,
    ],
  },
  {
    id: "2026-12-04-narration",
    // Studio narration: each sentence of a book's first chapters recorded once ahead of time,
    // found by book, voice, and a key made from the sentence text. Read by primary key. The
    // small books table says which books and chapters have it, for the media index.
    statements: [
      `CREATE TABLE IF NOT EXISTS narration (
        key TEXT PRIMARY KEY,
        audio BLOB NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS narration_books (
        book_id TEXT NOT NULL,
        voice TEXT NOT NULL,
        chapters TEXT NOT NULL,
        PRIMARY KEY (book_id, voice)
      )`,
    ],
  },
];

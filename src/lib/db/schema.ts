/**
 * Database schema. Book text is never stored permanently: `text_cache` holds parsed text
 * for recently read books only and is trimmed to a fixed size.
 */
export const SCHEMA: string[] = [
  `PRAGMA foreign_keys = ON`,

  // Catalog records found through the content sources, with their check results.
  `CREATE TABLE IF NOT EXISTS books (
    id TEXT PRIMARY KEY,
    source TEXT NOT NULL,
    source_ref TEXT NOT NULL,
    source_url TEXT NOT NULL,
    license TEXT NOT NULL,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    subjects TEXT NOT NULL DEFAULT '[]',
    language TEXT NOT NULL DEFAULT 'en',
    popularity INTEGER NOT NULL DEFAULT 0,
    price_cents INTEGER NOT NULL DEFAULT 0,
    formats TEXT NOT NULL DEFAULT '["digital"]',
    publisher_id TEXT,
    page_count INTEGER,
    word_count INTEGER NOT NULL DEFAULT 0,
    chapter_count INTEGER NOT NULL DEFAULT 0,
    theme_id TEXT,
    status TEXT NOT NULL DEFAULT 'candidate' CHECK (status IN ('candidate', 'ready', 'rejected')),
    reject_reason TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    checked_at INTEGER,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS books_status ON books(status, theme_id, popularity DESC)`,
  // The background job's waiting list per source, without scanning every candidate.
  `CREATE INDEX IF NOT EXISTS books_queue ON books(status, theme_id, source, attempts, popularity DESC)`,
  // Full-text search over books that passed their checks (title and author).
  `CREATE VIRTUAL TABLE IF NOT EXISTS books_fts USING fts5(id UNINDEXED, title, author)`,

  `CREATE TABLE IF NOT EXISTS text_cache (
    book_id TEXT PRIMARY KEY REFERENCES books(id) ON DELETE CASCADE,
    chapters TEXT NOT NULL,
    fetched_at INTEGER NOT NULL,
    used_at INTEGER NOT NULL
  )`,

  // Where discovery left off in each source, per theme.
  `CREATE TABLE IF NOT EXISTS discover_cursors (
    source TEXT NOT NULL,
    theme_id TEXT NOT NULL,
    cursor TEXT,
    exhausted_at INTEGER,
    PRIMARY KEY (source, theme_id)
  )`,

  // Catalog index of Project Gutenberg (metadata only), refreshed daily.
  `CREATE TABLE IF NOT EXISTS gutenberg_index (
    ebook_number INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    language TEXT NOT NULL,
    subjects TEXT NOT NULL
  )`,
  // Full-text search over English Gutenberg entries, so lookups never scan the whole index.
  `CREATE VIRTUAL TABLE IF NOT EXISTS gutenberg_fts USING fts5(title, author, subjects)`,
  // Daily usage counters for the free-plan budgets (see src/lib/usage/limits.ts).
  `CREATE TABLE IF NOT EXISTS usage_daily (
    day TEXT NOT NULL,
    key TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (day, key)
  )`,
  `CREATE TABLE IF NOT EXISTS source_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,

  // One generated trailer per book (see src/lib/trailers).
  `CREATE TABLE IF NOT EXISTS trailers (
    book_id TEXT PRIMARY KEY REFERENCES books(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,

  `CREATE TABLE IF NOT EXISTS likes (
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (book_id, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS comments (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    parent_id TEXT REFERENCES comments(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    display_name TEXT NOT NULL,
    text TEXT NOT NULL,
    spoiler INTEGER NOT NULL DEFAULT 0,
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS comments_book ON comments(book_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS comment_likes (
    comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    PRIMARY KEY (comment_id, user_id)
  )`,
  `CREATE TABLE IF NOT EXISTS reports (
    comment_id TEXT NOT NULL REFERENCES comments(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (comment_id, user_id)
  )`,

  `CREATE TABLE IF NOT EXISTS print_batches (
    id TEXT PRIMARY KEY,
    threshold INTEGER NOT NULL,
    status TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL REFERENCES books(id),
    user_id TEXT NOT NULL,
    format TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    author_cents INTEGER NOT NULL,
    print_cents INTEGER NOT NULL,
    shipping_cents INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    batch_id TEXT REFERENCES print_batches(id),
    status TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS orders_user ON orders(user_id)`,

  // Minimal engagement signals (trailer completion, book starts, saves, returns).
  `CREATE TABLE IF NOT EXISTS events (
    type TEXT NOT NULL,
    book_id TEXT,
    user_id TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
];

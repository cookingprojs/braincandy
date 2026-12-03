import { db } from "@/lib/db/client";

/**
 * What readers think of a book, shown after a trailer's title card: the most-liked
 * spoiler-free comment ("Readers say") and a Popular mark backed by the library's own
 * download figures. Read per request, so it follows new comments and likes.
 */
export interface TrailerBuzz {
  readersSay: { text: string; name: string } | null;
  popular: string | null;
}

/** Project Gutenberg counts downloads in the last 30 days; Internet Archive counts all of them. */
const POPULAR_AT: Record<string, { downloads: number; label: (n: string) => string }> = {
  gutenberg: { downloads: 20_000, label: (n) => `${n} downloads on Project Gutenberg in the last 30 days` },
  archive: { downloads: 50_000, label: (n) => `${n} downloads on the Internet Archive` },
};

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 0 });

export function popularLabel(source: string, popularity: number): string | null {
  const rule = POPULAR_AT[source];
  if (!rule || popularity < rule.downloads) return null;
  return rule.label(compact.format(popularity));
}

/** Short enough to read in a few seconds, long enough to say something. */
const MIN_CHARS = 20;
const MAX_CHARS = 160;

/**
 * The top-level, spoiler-free, visible comment with the most likes (at least one, so it is
 * something other readers agreed with). Uses the comments(book_id) index; the likes join is
 * on the comment_likes primary key.
 */
export async function readersSay(bookId: string): Promise<TrailerBuzz["readersSay"]> {
  const client = await db();
  const row = (
    await client.execute({
      sql: `SELECT c.text, c.display_name, COUNT(l.user_id) AS likes
            FROM comments c JOIN comment_likes l ON l.comment_id = c.id
            WHERE c.book_id = ? AND c.parent_id IS NULL AND c.spoiler = 0 AND c.hidden = 0
              AND length(c.text) BETWEEN ? AND ?
            GROUP BY c.id ORDER BY likes DESC, c.created_at DESC LIMIT 1`,
      args: [bookId, MIN_CHARS, MAX_CHARS],
    })
  ).rows[0];
  return row ? { text: String(row.text), name: String(row.display_name) } : null;
}

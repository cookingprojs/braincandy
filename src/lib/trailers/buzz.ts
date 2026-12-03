import { db } from "@/lib/db/client";

export { popularLabel } from "@/lib/catalog/popularity";

/**
 * What readers think of a book, shown after a trailer's title card: the most-liked
 * spoiler-free comment ("Readers say") and a Popular mark backed by the library's own
 * download figures. Read per request, so it follows new comments and likes.
 */
export interface TrailerBuzz {
  readersSay: { text: string; name: string } | null;
  popular: string | null;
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

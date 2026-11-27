import { db } from "@/lib/db/client";

export interface BookSocial {
  likes: number;
  comments: number;
  liked: boolean;
}

/** Like and comment counts for a book, and whether this visitor liked it. Two indexed reads. */
export async function bookSocial(bookId: string, visitor: string | null): Promise<BookSocial | null> {
  const client = await db();
  const row = (
    await client.execute({ sql: `SELECT like_count, comment_count FROM books WHERE id = ?`, args: [bookId] })
  ).rows[0];
  if (!row) return null;
  const liked = visitor
    ? (await client.execute({ sql: `SELECT 1 FROM likes WHERE book_id = ? AND user_id = ?`, args: [bookId, visitor] }))
        .rows.length > 0
    : false;
  return { likes: Number(row.like_count), comments: Number(row.comment_count), liked };
}

/**
 * Likes or unlikes a book for a visitor and keeps the stored count in step. The insert or
 * delete only changes the count when it actually changed a row, so repeated taps are safe.
 */
export async function setBookLike(bookId: string, visitor: string, liked: boolean): Promise<BookSocial | null> {
  const client = await db();
  const tx = await client.transaction("write");
  try {
    const change = liked
      ? await tx.execute({
          sql: `INSERT OR IGNORE INTO likes (book_id, user_id, created_at) VALUES (?, ?, ?)`,
          args: [bookId, visitor, Date.now()],
        })
      : await tx.execute({ sql: `DELETE FROM likes WHERE book_id = ? AND user_id = ?`, args: [bookId, visitor] });
    if (change.rowsAffected > 0) {
      await tx.execute({
        sql: `UPDATE books SET like_count = MAX(0, like_count + ?) WHERE id = ?`,
        args: [liked ? 1 : -1, bookId],
      });
    }
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
  return bookSocial(bookId, visitor);
}

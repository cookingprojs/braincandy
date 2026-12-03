import { randomUUID } from "node:crypto";
import { db } from "@/lib/db/client";
import type { CommentInput, ReportReason } from "./validate";

/** A comment hides itself once this many different readers report it. */
const HIDE_AFTER_REPORTS = 3;
const PAGE_SIZE = 50;

export interface CommentView {
  id: string;
  parentId: string | null;
  name: string;
  /** Reached the Candy Crown in Trick or Treat. */
  crown: boolean;
  text: string;
  spoiler: boolean;
  createdAt: number;
  likes: number;
  liked: boolean;
  mine: boolean;
  replies: CommentView[];
}

/**
 * The discussion for a book: newest top-level comments first, each with its replies in
 * order (one level deep, as on Threads). Hidden comments are left out. Uses the
 * `comments_thread` index; at most a page of comments is read.
 */
export async function listComments(bookId: string, visitor: string | null): Promise<CommentView[]> {
  const client = await db();
  const top = await client.execute({
    sql: `SELECT * FROM comments WHERE book_id = ? AND parent_id IS NULL AND hidden = 0 ORDER BY created_at DESC LIMIT ?`,
    args: [bookId, PAGE_SIZE],
  });
  const ids = top.rows.map((r) => String(r.id));
  const replies = ids.length
    ? await client.execute({
        sql: `SELECT * FROM comments WHERE book_id = ? AND parent_id IN (${ids.map(() => "?").join(",")}) AND hidden = 0 ORDER BY created_at ASC`,
        args: [bookId, ...ids],
      })
    : { rows: [] };
  const all = [...top.rows, ...replies.rows];
  const liked = new Set<string>();
  if (visitor && all.length) {
    const result = await client.execute({
      sql: `SELECT comment_id FROM comment_likes WHERE user_id = ? AND comment_id IN (${all.map(() => "?").join(",")})`,
      args: [visitor, ...all.map((r) => String(r.id))],
    });
    result.rows.forEach((r) => liked.add(String(r.comment_id)));
  }

  const toView = (r: (typeof all)[number]): CommentView => ({
    id: String(r.id),
    parentId: r.parent_id ? String(r.parent_id) : null,
    name: String(r.display_name),
    crown: Number(r.crown ?? 0) === 1,
    text: String(r.text),
    spoiler: Number(r.spoiler) === 1,
    createdAt: Number(r.created_at),
    likes: Number(r.like_count ?? 0),
    liked: liked.has(String(r.id)),
    mine: visitor !== null && String(r.user_id) === visitor,
    replies: [],
  });
  const threads = top.rows.map(toView);
  const byId = new Map(threads.map((t) => [t.id, t]));
  for (const reply of replies.rows.map(toView)) byId.get(reply.parentId ?? "")?.replies.push(reply);
  return threads;
}

export type AddResult = { ok: true; comment: CommentView } | { ok: false; error: string };

/** Adds a comment or a reply. Replies always attach to a top-level comment (one level deep). */
export async function addComment(bookId: string, visitor: string, input: CommentInput): Promise<AddResult> {
  const client = await db();
  let parentId = input.parentId;
  if (parentId) {
    const parent = (
      await client.execute({
        sql: `SELECT id, parent_id, book_id, hidden FROM comments WHERE id = ?`,
        args: [parentId],
      })
    ).rows[0];
    if (!parent || String(parent.book_id) !== bookId || Number(parent.hidden) === 1) {
      return { ok: false, error: "That comment is no longer available." };
    }
    parentId = parent.parent_id ? String(parent.parent_id) : String(parent.id);
  }
  const id = randomUUID();
  const now = Date.now();
  await client.batch(
    [
      {
        sql: `INSERT INTO comments (id, book_id, parent_id, user_id, display_name, crown, text, spoiler, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, bookId, parentId, visitor, input.name, input.crown ? 1 : 0, input.text, input.spoiler ? 1 : 0, now],
      },
      { sql: `UPDATE books SET comment_count = comment_count + 1 WHERE id = ?`, args: [bookId] },
    ],
    "write",
  );
  return {
    ok: true,
    comment: {
      id,
      parentId,
      name: input.name,
      crown: input.crown,
      text: input.text,
      spoiler: input.spoiler,
      createdAt: now,
      likes: 0,
      liked: false,
      mine: true,
      replies: [],
    },
  };
}

export async function setCommentLike(commentId: string, visitor: string, liked: boolean): Promise<number | null> {
  const client = await db();
  const exists = (
    await client.execute({ sql: `SELECT 1 FROM comments WHERE id = ? AND hidden = 0`, args: [commentId] })
  ).rows.length;
  if (!exists) return null;
  const change = liked
    ? await client.execute({
        sql: `INSERT OR IGNORE INTO comment_likes (comment_id, user_id) VALUES (?, ?)`,
        args: [commentId, visitor],
      })
    : await client.execute({
        sql: `DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ?`,
        args: [commentId, visitor],
      });
  if (change.rowsAffected > 0) {
    await client.execute({
      sql: `UPDATE comments SET like_count = MAX(0, like_count + ?) WHERE id = ?`,
      args: [liked ? 1 : -1, commentId],
    });
  }
  const row = (await client.execute({ sql: `SELECT like_count FROM comments WHERE id = ?`, args: [commentId] }))
    .rows[0];
  return Number(row?.like_count ?? 0);
}

/**
 * Records a report. A reader can report a comment once. After several different readers
 * report it, the comment is hidden. A spoiler report marks the comment as a spoiler instead.
 */
export async function reportComment(commentId: string, visitor: string, reason: ReportReason): Promise<boolean> {
  const client = await db();
  const change = await client.execute({
    sql: `INSERT OR IGNORE INTO reports (comment_id, user_id, reason, created_at) VALUES (?, ?, ?, ?)`,
    args: [commentId, visitor, reason, Date.now()],
  });
  if (change.rowsAffected === 0) return true;
  if (reason === "spoiler") {
    await client.execute({ sql: `UPDATE comments SET spoiler = 1 WHERE id = ?`, args: [commentId] });
    return true;
  }
  const result = await client.execute({
    sql: `UPDATE comments SET report_count = report_count + 1, hidden = CASE WHEN report_count + 1 >= ? THEN 1 ELSE hidden END
          WHERE id = ? RETURNING report_count, book_id`,
    args: [HIDE_AFTER_REPORTS, commentId],
  });
  const row = result.rows[0];
  // The moment a comment is hidden, it stops counting toward the book's comment total.
  if (row && Number(row.report_count) === HIDE_AFTER_REPORTS) {
    await client.execute({
      sql: `UPDATE books SET comment_count = MAX(0, comment_count - 1) WHERE id = ?`,
      args: [String(row.book_id)],
    });
  }
  return true;
}

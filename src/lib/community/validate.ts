/** Rules for what readers can post. Text is stored as plain text and always shown escaped. */
export const COMMENT_MAX = 500;
export const NAME_MAX = 30;
export const REPORT_REASONS = ["spoiler", "offensive", "spam", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface CommentInput {
  text: string;
  name: string;
  spoiler: boolean;
  parentId: string | null;
  /** The commenter has reached the Candy Crown (shown as a crown next to their name). */
  crown: boolean;
}

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

/** Removes control characters and collapses runs of blank lines. */
function tidy(text: string): string {
  return text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function validateComment(body: unknown): Validated<CommentInput> {
  if (typeof body !== "object" || body === null) return { ok: false, error: "Please write a comment." };
  const b = body as Record<string, unknown>;
  const text = tidy(typeof b.text === "string" ? b.text : "");
  const name = tidy(typeof b.name === "string" ? b.name : "").replace(/\s+/g, " ");
  if (!text) return { ok: false, error: "Please write a comment." };
  if (text.length > COMMENT_MAX) return { ok: false, error: `Comments can be up to ${COMMENT_MAX} characters.` };
  if (!name) return { ok: false, error: "Please choose a display name." };
  if (name.length > NAME_MAX) return { ok: false, error: `Names can be up to ${NAME_MAX} characters.` };
  const parentId = typeof b.parentId === "string" && /^[0-9a-f-]{36}$/.test(b.parentId) ? b.parentId : null;
  return { ok: true, value: { text, name, spoiler: b.spoiler === true, parentId, crown: b.crown === true } };
}

export function validateReason(body: unknown): ReportReason | null {
  const reason = (body as Record<string, unknown> | null)?.reason;
  return REPORT_REASONS.find((r) => r === reason) ?? null;
}

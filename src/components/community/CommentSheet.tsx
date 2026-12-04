"use client";

import { HeadingDecor } from "@/components/brand/HeadingDecor";
import { Flag, Heart, X, Crown } from "@/components/brand/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CommentView } from "@/lib/community/comments";
import { COMMENT_MAX, NAME_MAX, REPORT_REASONS, type ReportReason } from "@/lib/community/validate";
import { crowned, readTreats, treatsFor } from "@/lib/reading/treats";
import styles from "./CommentSheet.module.css";

interface CommentSheetProps {
  book: { id: string; title: string };
  onClose: () => void;
  onPosted: () => void;
}

const NAME_KEY = "braincandy:display-name";
const REASON_LABELS: Record<ReportReason, string> = {
  spoiler: "It's a spoiler",
  offensive: "It's offensive",
  spam: "It's spam",
  other: "Something else",
};

function timeAgo(at: number): string {
  const minutes = Math.floor((Date.now() - at) / 60_000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d`;
  return new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function Comment({
  comment,
  onReply,
  onChange,
}: {
  comment: CommentView;
  onReply?: (comment: CommentView) => void;
  onChange: (comment: CommentView) => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);

  async function like() {
    const liked = !comment.liked;
    onChange({ ...comment, liked, likes: Math.max(0, comment.likes + (liked ? 1 : -1)) });
    const response = await fetch(`/api/comments/${comment.id}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ liked }),
    }).catch(() => null);
    if (!response?.ok) onChange(comment);
  }

  async function report(reason: ReportReason) {
    setReporting(false);
    const response = await fetch(`/api/comments/${comment.id}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    }).catch(() => null);
    if (response?.ok) setReported(true);
  }

  const hidden = comment.spoiler && !revealed;
  return (
    <article className={styles.comment}>
      <div className={styles.avatar} aria-hidden="true">
        {initials(comment.name)}
      </div>
      <div className={styles.body}>
        <header className={styles.meta}>
          <span className={styles.name}>
            {comment.name}
            {comment.crown ? <Crown className={styles.crown} aria-label="Candy Crown reader" size={14} /> : null}
          </span>
          <time className={styles.time} dateTime={new Date(comment.createdAt).toISOString()}>
            {timeAgo(comment.createdAt)}
          </time>
        </header>
        {hidden ? (
          <button type="button" className={styles.spoiler} onClick={() => setRevealed(true)}>
            <span className={styles.spoilerBlur} aria-hidden="true">
              {comment.text}
            </span>
            <span className={styles.spoilerLabel}>Spoiler. Tap to show</span>
          </button>
        ) : (
          <p className={styles.text}>{comment.text}</p>
        )}
        <div className={styles.tools}>
          <button
            type="button"
            className={`${styles.tool} ${comment.liked ? styles.liked : ""}`}
            onClick={like}
            aria-pressed={comment.liked}
            aria-label={comment.liked ? "Unlike comment" : "Like comment"}
          >
            <Heart aria-hidden="true" size={15} fill={comment.liked ? "currentColor" : "none"} />
            {comment.likes > 0 ? <span>{comment.likes}</span> : null}
          </button>
          {onReply ? (
            <button type="button" className={styles.tool} onClick={() => onReply(comment)}>
              Reply
            </button>
          ) : null}
          {comment.mine ? null : reported ? (
            <span className={styles.toolNote}>Reported. Thank you.</span>
          ) : (
            <button
              type="button"
              className={styles.tool}
              onClick={() => setReporting((r) => !r)}
              aria-expanded={reporting}
              aria-label="Report comment"
            >
              <Flag aria-hidden="true" size={14} />
            </button>
          )}
        </div>
        {reporting ? (
          <div className={styles.reasons} role="group" aria-label="Why are you reporting this comment?">
            {REPORT_REASONS.map((reason) => (
              <button key={reason} type="button" className={styles.reason} onClick={() => report(reason)}>
                {REASON_LABELS[reason]}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

/**
 * The discussion for a book, in the style of Threads: comments with replies one level deep,
 * joined by a thread line. Opens over the page as a bottom sheet on phones and a side panel
 * on desktop. Comments marked as spoilers are left out until the reader turns on Show
 * spoilers; then each is still blurred until tapped.
 */
export function CommentSheet({ book, onClose, onPosted }: CommentSheetProps) {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const [comments, setComments] = useState<CommentView[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [text, setText] = useState("");
  const [name, setName] = useState(() => (typeof window === "undefined" ? "" : (localStorage.getItem(NAME_KEY) ?? "")));
  const [askName] = useState(() => !name);
  const [spoiler, setSpoiler] = useState(false);
  // Spoilers are left out of the list until the reader chooses to see them.
  const [showSpoilers, setShowSpoilers] = useState(false);
  const [replyTo, setReplyTo] = useState<CommentView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const textArea = useRef<HTMLTextAreaElement | null>(null);
  const title = book.title.split(/[;:]/)[0]!.trim();

  useEffect(() => {
    dialog.current?.showModal();
    let cancelled = false;
    fetch(`/api/books/${encodeURIComponent(book.id)}/comments`)
      .then((r) =>
        r.ok ? (r.json() as Promise<{ comments: CommentView[] }>) : Promise.reject(new Error(String(r.status))),
      )
      .then((data) => !cancelled && setComments(data.comments))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [book.id]);

  const update = useCallback((changed: CommentView) => {
    setComments(
      (list) =>
        list?.map((c) =>
          c.id === changed.id
            ? { ...changed, replies: c.replies }
            : { ...c, replies: c.replies.map((r) => (r.id === changed.id ? changed : r)) },
        ) ?? null,
    );
  }, []);

  function startReply(comment: CommentView) {
    setReplyTo(comment);
    textArea.current?.focus();
  }

  async function post(event: React.FormEvent) {
    event.preventDefault();
    setPosting(true);
    setError(null);
    try {
      const response = await fetch(`/api/books/${encodeURIComponent(book.id)}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          name,
          spoiler,
          parentId: replyTo?.id ?? null,
          crown: crowned(treatsFor(readTreats().words)),
        }),
      });
      const data = (await response.json()) as { comment?: CommentView; error?: string };
      if (!response.ok || !data.comment)
        throw new Error(data.error ?? "Your comment couldn't be posted. Please try again.");
      const posted = data.comment;
      localStorage.setItem(NAME_KEY, name.trim());
      setComments((list) => {
        if (!posted.parentId) return [posted, ...(list ?? [])];
        return list?.map((c) => (c.id === posted.parentId ? { ...c, replies: [...c.replies, posted] } : c)) ?? null;
      });
      setText("");
      setSpoiler(false);
      setReplyTo(null);
      onPosted();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your comment couldn't be posted. Please try again.");
    } finally {
      setPosting(false);
    }
  }

  const spoilerCount =
    comments?.reduce((n, c) => n + (c.spoiler ? 1 : 0) + c.replies.filter((r) => r.spoiler).length, 0) ?? 0;

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby="comments-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id="comments-title" className={styles.title}>
            Comments on {title}
            <HeadingDecor text="Comments" />
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={() => dialog.current?.close()}
            aria-label="Close comments"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>

        <div className={styles.list}>
          {failed ? (
            <p className={styles.empty}>Comments are unavailable right now. Please try again shortly.</p>
          ) : null}
          {!failed && comments === null ? <p className={styles.empty}>Loading comments…</p> : null}
          {comments?.length === 0 ? <p className={styles.empty}>No comments yet. Start the conversation.</p> : null}
          {spoilerCount > 0 ? (
            <label className={styles.spoilerFilter}>
              <input type="checkbox" checked={showSpoilers} onChange={(e) => setShowSpoilers(e.target.checked)} />
              Show spoilers ({spoilerCount})
            </label>
          ) : null}
          {comments
            ?.filter((thread) => showSpoilers || !thread.spoiler)
            .map((thread) => {
              const replies = thread.replies.filter((r) => showSpoilers || !r.spoiler);
              return (
                <div key={thread.id} className={styles.thread}>
                  <Comment comment={thread} onReply={startReply} onChange={update} />
                  {replies.length > 0 ? (
                    <div className={styles.replies}>
                      {replies.map((reply) => (
                        <Comment key={reply.id} comment={reply} onChange={update} />
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          {comments && comments.length > 0 && !showSpoilers && comments.every((c) => c.spoiler) ? (
            <p className={styles.empty}>Every comment here has spoilers. Turn on Show spoilers to read them.</p>
          ) : null}
        </div>

        <form className={styles.composer} onSubmit={post}>
          {replyTo ? (
            <p className={styles.replying}>
              Replying to {replyTo.name}
              <button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply">
                <X aria-hidden="true" size={14} />
              </button>
            </p>
          ) : null}
          {!askName ? null : (
            <input
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name"
              aria-label="Display name"
              maxLength={NAME_MAX}
              required
            />
          )}
          <textarea
            ref={textArea}
            className={styles.input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={replyTo ? `Reply to ${replyTo.name}` : "Share what this trailer made you feel"}
            aria-label={replyTo ? `Reply to ${replyTo.name}` : "Write a comment"}
            maxLength={COMMENT_MAX}
            rows={2}
            required
          />
          <div className={styles.row}>
            <label className={styles.check}>
              <input type="checkbox" checked={spoiler} onChange={(e) => setSpoiler(e.target.checked)} />
              Contains spoilers
            </label>
            <button type="submit" className={styles.post} disabled={posting || !text.trim() || !name.trim()}>
              {posting ? "Posting…" : "Post"}
            </button>
          </div>
          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}
        </form>
      </div>
    </dialog>
  );
}

"use client";

import { Bookmark, Heart, MessageCircle, Share2 } from "@/components/brand/icons";
import { useState } from "react";
import { toggleSaved, useSavedBooks } from "@/lib/library/saved";
import { CommentSheet } from "./CommentSheet";
import { useBookSocial } from "./useBookSocial";
import styles from "./BookActions.module.css";

interface BookActionsProps {
  book: { id: string; title: string; author: string };
  /** Load counts only for books on screen. */
  active: boolean;
}

function compact(n: number): string {
  if (n < 1_000) return String(n);
  if (n < 1_000_000) return `${(n / 1_000).toFixed(n < 10_000 ? 1 : 0).replace(/\.0$/, "")}K`;
  return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
}

/** Like, comment, share, and save, for a book's trailer. */
export function BookActions({ book, active }: BookActionsProps) {
  const { social, toggleLike, addedComment } = useBookSocial(book.id, active);
  const saved = useSavedBooks().some((b) => b.id === book.id);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);
  const title = book.title.split(/[;:]/)[0]!.trim();

  async function share() {
    const url = `${window.location.origin}/book/${encodeURIComponent(book.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: `${title} by ${book.author} on BrainCandy`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote("Link copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareNote("Couldn't share this link");
    }
    setTimeout(() => setShareNote(null), 2_000);
  }

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={`${styles.action} ${social?.liked ? styles.liked : ""}`}
        onClick={toggleLike}
        disabled={!social}
        aria-pressed={social?.liked ?? false}
        aria-label={social?.liked ? `Unlike ${title}` : `Like ${title}`}
      >
        <Heart aria-hidden="true" size={20} fill={social?.liked ? "currentColor" : "none"} />
        <span>{social ? compact(social.likes) : ""}</span>
      </button>
      <button
        type="button"
        className={styles.action}
        onClick={() => setCommentsOpen(true)}
        aria-label={`Comments on ${title}`}
      >
        <MessageCircle aria-hidden="true" size={20} />
        <span>{social ? compact(social.comments) : ""}</span>
      </button>
      <button type="button" className={styles.action} onClick={share} aria-label={`Share ${title}`}>
        <Share2 aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        className={`${styles.action} ${saved ? styles.saved : ""}`}
        onClick={() => toggleSaved({ id: book.id, title: book.title, author: book.author })}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${title} from your library` : `Save ${title} to your library`}
      >
        <Bookmark aria-hidden="true" size={20} fill={saved ? "currentColor" : "none"} />
      </button>
      <span className={styles.note} role="status" aria-live="polite">
        {shareNote}
      </span>
      {commentsOpen ? (
        <CommentSheet book={book} onClose={() => setCommentsOpen(false)} onPosted={addedComment} />
      ) : null}
    </div>
  );
}

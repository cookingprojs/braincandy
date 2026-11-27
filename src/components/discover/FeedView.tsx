"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { FeedBook, FeedResponse } from "./types";
import styles from "./FeedView.module.css";

const PAGE_SIZE = 8;
/** Start loading the next page when the reader is this many cards from the end. */
const LOAD_AHEAD = 3;
const RETRY_MS = 4_000;

const SOURCE_NAMES: Record<string, string> = {
  gutenberg: "Project Gutenberg",
  archive: "Internet Archive",
};

/**
 * Continuous discovery feed: one book per screen, swipe or scroll for the next. More books
 * load before the reader reaches the end. When a card comes into view, the opening of that
 * book and the next one are fetched in the background, so Start reading opens instantly.
 */
export function FeedView({ initial }: { initial: FeedResponse }) {
  const [books, setBooks] = useState<FeedBook[]>(initial.books);
  const [nextOffset, setNextOffset] = useState<number | null>(initial.nextOffset);
  const [filling, setFilling] = useState(initial.filling);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const loadMore = useCallback(async () => {
    if (loading.current) return;
    const offset = nextOffset ?? books.length;
    if (nextOffset === null && !filling) return;
    loading.current = true;
    try {
      const response = await fetch(`/api/feed?offset=${offset}&limit=${PAGE_SIZE}`);
      if (!response.ok) throw new Error(String(response.status));
      const page = (await response.json()) as FeedResponse;
      setBooks((current) => {
        const known = new Set(current.map((b) => b.id));
        return [...current, ...page.books.filter((b) => !known.has(b.id))];
      });
      setNextOffset(page.nextOffset);
      setFilling(page.filling);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      loading.current = false;
    }
  }, [books.length, filling, nextOffset]);

  // While the server is still gathering books, ask again every few seconds.
  useEffect(() => {
    if (!filling || nextOffset !== null) return;
    const timer = setTimeout(loadMore, RETRY_MS);
    return () => clearTimeout(timer);
  }, [filling, nextOffset, loadMore, books.length]);

  useEffect(() => {
    observer.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          const here = books[index];
          const next = books[index + 1];
          if (here) prefetchOpening(here.id);
          if (next) prefetchOpening(next.id);
          if (index >= books.length - LOAD_AHEAD) void loadMore();
        }
      },
      { threshold: 0.6 },
    );
    return () => observer.current?.disconnect();
  }, [books, loadMore]);

  const observe = useCallback((node: HTMLElement | null) => {
    if (node) observer.current?.observe(node);
  }, []);

  if (books.length === 0) {
    return (
      <div className={styles.empty} role="status">
        <p className={styles.emptyTitle}>Gathering stories…</p>
        <p className={styles.emptyText}>
          {failed
            ? "The libraries are slow to answer. Trying again."
            : "Checking public-domain books from the libraries."}
        </p>
      </div>
    );
  }

  return (
    <ol className={styles.feed} aria-label="Books to discover">
      {books.map((book, index) => (
        <li key={book.id} className={styles.card} data-index={index} ref={observe}>
          <BookCover bookId={book.id} title={book.title} author={book.author} />
          <div className={styles.details}>
            <h2 className={styles.title}>{book.title.split(/[;:]/)[0]}</h2>
            <p className={styles.author}>{book.author}</p>
            {book.description ? <p className={styles.description}>{book.description}</p> : null}
            <p className={styles.meta}>
              {book.chapterCount} {book.chapterCount === 1 ? "part" : "chapters"} ·{" "}
              {SOURCE_NAMES[book.source] ?? book.source}
            </p>
            <div className={styles.actions}>
              <Link className={styles.primary} href={`/read/${encodeURIComponent(book.id)}`}>
                Start reading
              </Link>
              <Link className={styles.secondary} href={`/book/${encodeURIComponent(book.id)}`}>
                About this book
              </Link>
            </div>
          </div>
        </li>
      ))}
      {nextOffset === null && !filling ? (
        <li className={styles.end}>You have seen every book on this shelf for now. New ones arrive daily.</li>
      ) : null}
    </ol>
  );
}

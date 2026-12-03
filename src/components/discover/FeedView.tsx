"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { BookActions } from "@/components/community/BookActions";
import { TrailerPlayer } from "@/components/trailer/TrailerPlayer";
import { loadTrailer } from "@/components/trailer/useTrailer";
import { AddOwnBookButton } from "@/components/library/AddOwnBookButton";
import { HalloweenCreature } from "./HalloweenCreature";
import { TasteBox } from "./TasteBox";
import { feedUrl, useTaste } from "@/lib/recommend/taste-store";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { ThemeLook } from "@/lib/themes/themes";
import type { FeedBook, FeedResponse } from "./types";
import styles from "./FeedView.module.css";

const PAGE_SIZE = 8;
/** Start loading the next page when the reader is this many cards from the end. */
const LOAD_AHEAD = 3;
/** Trailers and openings of the next few books load while the current one plays. */
const TRAILERS_AHEAD = 3;
const OPENINGS_AHEAD = 2;
const RETRY_MS = 4_000;
/** The "Add your own book" card comes after this many books. */
const OWN_BOOK_AFTER = 3;
/** The "What would you like to read?" card comes after this many books. */
const TASTE_AFTER = 1;

const SOURCE_NAMES: Record<string, string> = {
  gutenberg: "Project Gutenberg",
  archive: "Internet Archive",
};

/**
 * Continuous discovery feed: one book per screen, swipe or scroll for the next. More books
 * load before the reader reaches the end. When a card comes into view, the opening of that
 * book and the next one are fetched in the background, so Start reading opens instantly.
 */
export function FeedView({ initial, look }: { initial: FeedResponse; look: ThemeLook }) {
  const [books, setBooks] = useState<FeedBook[]>(initial.books);
  const [nextOffset, setNextOffset] = useState<number | null>(initial.nextOffset);
  const [filling, setFilling] = useState(initial.filling);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);
  const taste = useTaste();

  // When the reader says what they like, the feed starts again with books that fit first.
  const shownTaste = useRef("");
  useEffect(() => {
    if (taste === shownTaste.current) return;
    shownTaste.current = taste;
    let cancelled = false;
    void fetch(feedUrl(0, PAGE_SIZE, taste))
      .then((r) => (r.ok ? (r.json() as Promise<FeedResponse>) : null))
      .then((page) => {
        if (cancelled || !page) return;
        setBooks(page.books);
        setNextOffset(page.nextOffset);
        setFilling(page.filling);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [taste]);

  const loadMore = useCallback(async () => {
    if (loading.current) return;
    const offset = nextOffset ?? books.length;
    if (nextOffset === null && !filling) return;
    loading.current = true;
    try {
      const response = await fetch(feedUrl(offset, PAGE_SIZE, taste));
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
  }, [books.length, filling, nextOffset, taste]);

  // While the server is still gathering books, ask again every few seconds.
  useEffect(() => {
    if (!filling || nextOffset !== null) return;
    const timer = setTimeout(loadMore, RETRY_MS);
    return () => clearTimeout(timer);
  }, [filling, nextOffset, loadMore, books.length]);

  // Watch every card. The observer is rebuilt when the list changes, and it observes the
  // cards itself, so new cards are always watched.
  const list = useRef<HTMLOListElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // When a trailer ends with autoplay on, move to the next book.
  const showNext = useCallback((index: number) => {
    const next = list.current?.querySelector<HTMLElement>(`li[data-index="${index + 1}"]`);
    next?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          setActiveIndex(index);
          for (let ahead = 0; ahead <= TRAILERS_AHEAD; ahead++) {
            const book = books[index + ahead];
            if (!book) break;
            void loadTrailer(book.id);
            if (ahead <= OPENINGS_AHEAD) prefetchOpening(book.id);
          }
          if (index >= books.length - LOAD_AHEAD) void loadMore();
        }
      },
      { root: list.current, threshold: 0.6 },
    );
    list.current?.querySelectorAll("li[data-index]").forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [books, loadMore]);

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
    <ol ref={list} className={styles.feed} aria-label="Books to discover">
      {books.map((book, index) => (
        <Fragment key={book.id}>
          {index === OWN_BOOK_AFTER ? <OwnBookCard /> : null}
          {index === TASTE_AFTER ? (
            <li className={`${styles.card} ${styles.ownCard}`}>
              <div className={styles.details}>
                <TasteBox compact />
              </div>
            </li>
          ) : null}
          <li className={styles.card} data-index={index}>
            {look === "kiroween" ? <HalloweenCreature index={index} /> : null}
            <TrailerPlayer
              key={index === activeIndex ? `${book.id}-on` : book.id}
              book={book}
              look={look}
              variant="card"
              active={index === activeIndex}
              onEnded={() => showNext(index)}
            />
            <div className={styles.details}>
              <h2 className={styles.title}>{book.title.split(/[;:]/)[0]}</h2>
              <p className={styles.author}>{book.author}</p>
              {book.description ? <p className={styles.description}>{book.description}</p> : null}
              <p className={styles.meta}>
                {book.chapterCount} {book.chapterCount === 1 ? "part" : "chapters"} ·{" "}
                {SOURCE_NAMES[book.source] ?? book.source}
              </p>
              <BookActions book={book} active={Math.abs(index - activeIndex) <= 1} />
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
        </Fragment>
      ))}
      {books.length <= OWN_BOOK_AFTER ? <OwnBookCard /> : null}
      {nextOffset === null && !filling ? (
        <li className={styles.end}>You’re all caught up. New stories are added every day.</li>
      ) : null}
    </ol>
  );
}

/** A place in the feed to open a book the reader owns. */
function OwnBookCard() {
  return (
    <li className={`${styles.card} ${styles.ownCard}`}>
      <div className={styles.details}>
        <h2 className={styles.title}>Read your own book</h2>
        <p className={styles.description}>
          Open a plain text or EPUB file you own and read it here with every BrainCandy mode. It stays on this device.
        </p>
        <AddOwnBookButton variant="button" />
      </div>
    </li>
  );
}

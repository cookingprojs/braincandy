"use client";

import { StartReadingLink } from "@/components/reader/StartReadingLink";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookActions } from "@/components/community/BookActions";
import { TrailerPlayer } from "@/components/trailer/TrailerPlayer";
import { loadTrailer } from "@/components/trailer/useTrailer";
import type { FeedBook } from "@/components/discover/types";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { ThemeLook } from "@/lib/themes/themes";
import { useShelfFocus } from "./shelfFocus";
import styles from "./HomeHero.module.css";

/**
 * The featured area at the top of the desktop home. The featured book's trailer plays; when
 * it ends (and autoplay is on) the next featured book's trailer starts. The reader can pause,
 * turn autoplay off, or pick a book directly. It pauses while a shelf trailer plays or when
 * it is scrolled out of view, so only one trailer plays (and is heard) at a time.
 */
export function HomeHero({ books, look }: { books: FeedBook[]; look: ThemeLook }) {
  const [current, setCurrent] = useState(0);
  const book = books[current];
  const next = useCallback(() => setCurrent((i) => (books.length > 1 ? (i + 1) % books.length : i)), [books.length]);
  const shelfPlaying = useShelfFocus() !== null;
  // The trailer itself, not the whole section: it stops once less than half of it shows.
  const box = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      threshold: 0.5,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Every featured trailer loads up front, so switching between them never waits.
  useEffect(() => {
    books.forEach((b) => void loadTrailer(b.id));
  }, [books]);

  useEffect(() => {
    if (book) prefetchOpening(book.id);
  }, [book]);

  if (!book) return null;
  const title = book.title.split(/[;:]/)[0];

  return (
    <section className={styles.hero} aria-roledescription="carousel" aria-label="Featured books">
      <div ref={box} className={styles.media}>
        <TrailerPlayer
          key={book.id}
          book={book}
          look={look}
          variant="hero"
          active={inView && !shelfPlaying}
          onEnded={next}
        />
      </div>
      <div className={styles.info} key={`${book.id}-info`} aria-live="polite">
        <p className={styles.eyebrow}>Featured</p>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.author}>{book.author}</p>
        {book.description ? <p className={styles.description}>{book.description}</p> : null}
        <BookActions key={book.id} book={book} active />
        <div className={styles.actions}>
          <StartReadingLink className={styles.primary} bookId={book.id}>
            Start reading
          </StartReadingLink>
          <Link className={styles.secondary} href={`/book/${encodeURIComponent(book.id)}`}>
            About this book
          </Link>
        </div>
        {books.length > 1 ? (
          <div className={styles.dots} role="group" aria-label="Choose a featured book">
            {books.map((b, i) => (
              <button
                key={b.id}
                type="button"
                className={`${styles.dot} ${i === current ? styles.active : ""}`}
                aria-label={`Show ${b.title.split(/[;:]/)[0]}`}
                aria-current={i === current}
                onClick={() => setCurrent(i)}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

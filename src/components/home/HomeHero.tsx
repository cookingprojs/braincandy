"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import type { FeedBook } from "@/components/discover/types";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { ThemeLook } from "@/lib/themes/themes";
import styles from "./HomeHero.module.css";

const ROTATE_MS = 9_000;

/**
 * The featured area at the top of the desktop home. It moves to the next featured book on
 * its own, pauses while the pointer is over it, and the reader can pick a book directly.
 * When trailers exist, the trailer plays in the media area.
 */
export function HomeHero({ books, look }: { books: FeedBook[]; look: ThemeLook }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const book = books[current];

  useEffect(() => {
    if (paused || books.length < 2) return;
    const timer = setTimeout(() => setCurrent((i) => (i + 1) % books.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [current, paused, books.length]);

  useEffect(() => {
    if (book) prefetchOpening(book.id);
  }, [book]);

  if (!book) return null;
  const title = book.title.split(/[;:]/)[0];

  return (
    <section
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label="Featured books"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.media} key={book.id}>
        <BookCover
          bookId={book.id}
          title={book.title}
          author={book.author}
          theme={look === "kiroween" ? "kiroween" : "standard"}
        />
      </div>
      <div className={styles.info} key={`${book.id}-info`} aria-live="polite">
        <p className={styles.eyebrow}>Featured</p>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.author}>{book.author}</p>
        {book.description ? <p className={styles.description}>{book.description}</p> : null}
        <div className={styles.actions}>
          <Link className={styles.primary} href={`/read/${encodeURIComponent(book.id)}`}>
            Start reading
          </Link>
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

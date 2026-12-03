"use client";

import { ChevronLeft, ChevronRight } from "@/components/brand/icons";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import { HalloweenCreature } from "@/components/discover/HalloweenCreature";
import type { FeedBook } from "@/components/discover/types";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { ThemeLook } from "@/lib/themes/themes";
import styles from "./ShelfRow.module.css";

interface ShelfRowProps {
  title: string;
  books: FeedBook[];
  look: ThemeLook;
  index: number;
}

/**
 * One sideways-scrolling shelf. Arrow buttons appear only when there is more to see in that
 * direction. Hovering a book raises it and shows its details; the opening is prefetched.
 */
export function ShelfRow({ title, books, look, index }: ShelfRowProps) {
  const track = useRef<HTMLUListElement | null>(null);
  const [canBack, setCanBack] = useState(false);
  const [canForward, setCanForward] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCanBack(el.scrollLeft > 4);
    setCanForward(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const theme = look === "kiroween" ? "kiroween" : "standard";
  const headingId = `shelf-${index}`;

  return (
    <section className={styles.row} aria-labelledby={headingId}>
      <div className={styles.header}>
        <h2 id={headingId} className={styles.title}>
          {title}
        </h2>
        {look === "kiroween" ? <HalloweenCreature index={index * 5 + 1} placement="inline" /> : null}
      </div>
      <div className={styles.viewport}>
        {canBack ? (
          <button
            type="button"
            className={`${styles.arrow} ${styles.back}`}
            onClick={() => scroll(-1)}
            aria-label={`Scroll ${title} back`}
          >
            <ChevronLeft aria-hidden="true" size={28} />
          </button>
        ) : null}
        <ul ref={track} className={styles.track} onScroll={update}>
          {books.map((book) => (
            <li key={book.id} className={styles.item} onPointerEnter={() => prefetchOpening(book.id)}>
              <Link href={`/book/${encodeURIComponent(book.id)}`} className={styles.link}>
                <BookCover
                  bookId={book.id}
                  title={book.title}
                  author={book.author}
                  theme={theme}
                  size="small"
                  popular={book.popular}
                />
                <span className={styles.caption}>
                  <span className={styles.bookTitle}>{book.title.split(/[;:]/)[0]}</span>
                  <span className={styles.bookAuthor}>{book.author}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {canForward ? (
          <button
            type="button"
            className={`${styles.arrow} ${styles.forward}`}
            onClick={() => scroll(1)}
            aria-label={`Scroll ${title} forward`}
          >
            <ChevronRight aria-hidden="true" size={28} />
          </button>
        ) : null}
      </div>
    </section>
  );
}

"use client";

import { coverThemeFor } from "@/lib/covers/palette";
import { ChevronLeft, ChevronRight } from "@/components/brand/icons";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import { HalloweenCreature } from "@/components/discover/HalloweenCreature";
import type { FeedBook } from "@/components/discover/types";
import { TrailerPlayer } from "@/components/trailer/TrailerPlayer";
import { prefetchOpening } from "@/lib/reading/prefetch";
import { clearShelfFocus, setShelfFocus, useShelfFocus } from "./shelfFocus";
import type { ThemeLook } from "@/lib/themes/themes";
import styles from "./ShelfRow.module.css";

interface ShelfRowProps {
  title: string;
  books: FeedBook[];
  look: ThemeLook;
  index: number;
  /** The kids' shelf: picture-book covers. */
  kids?: boolean;
}

/** After the reader stops scrolling a shelf for this long, the first book in view plays its trailer. */
const SETTLE_MS = 350;
/** Pointing at a book with a mouse for this long plays its trailer. */
const HOVER_MS = 600;

/**
 * One sideways-scrolling shelf of covers. Arrow buttons appear only when there is more to
 * see in that direction. When the reader scrolls a shelf (or points at a book with a mouse),
 * that book's cover opens into its trailer, in place; only one trailer plays on the page at
 * a time, and it stops when its shelf leaves the screen. Tapping a cover opens the book.
 */
export function ShelfRow({ title, books, look, index, kids = false }: ShelfRowProps) {
  const track = useRef<HTMLUListElement | null>(null);
  const [canBack, setCanBack] = useState(false);
  const [canForward, setCanForward] = useState(false);
  const focus = useShelfFocus();
  const prefix = `${index}:`;
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hover = useRef<ReturnType<typeof setTimeout> | null>(null);
  const row = useRef<HTMLElement | null>(null);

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

  // The first book fully in view, once scrolling settles, plays its trailer.
  const onScroll = () => {
    update();
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const el = track.current;
      if (!el) return;
      const left = el.getBoundingClientRect().left;
      const items = [...el.querySelectorAll<HTMLElement>("li[data-book]")];
      const first = items.find((li) => li.getBoundingClientRect().left >= left + 8) ?? items[0];
      if (first?.dataset.book) setShelfFocus(prefix + first.dataset.book);
    }, SETTLE_MS);
  };

  // A shelf that leaves the screen stops its trailer.
  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && !entry.isIntersecting) clearShelfFocus(prefix);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [prefix]);

  useEffect(
    () => () => {
      if (settle.current) clearTimeout(settle.current);
      if (hover.current) clearTimeout(hover.current);
    },
    [],
  );

  const scroll = (direction: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const theme = coverThemeFor(look);
  const headingId = `shelf-${index}`;

  return (
    <section ref={row} className={styles.row} aria-labelledby={headingId}>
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
        <ul
          ref={track}
          className={styles.track}
          onScroll={onScroll}
          onPointerLeave={() => {
            if (hover.current) clearTimeout(hover.current);
          }}
        >
          {books.map((book) => {
            const playing = focus === prefix + book.id;
            const href = `/book/${encodeURIComponent(book.id)}`;
            return (
              <li
                key={book.id}
                data-book={book.id}
                className={`${styles.item} ${playing ? styles.playing : ""}`}
                onPointerEnter={(e) => {
                  prefetchOpening(book.id);
                  if (e.pointerType !== "mouse") return;
                  if (hover.current) clearTimeout(hover.current);
                  hover.current = setTimeout(() => setShelfFocus(prefix + book.id), HOVER_MS);
                }}
              >
                {playing ? (
                  <div className={styles.trailer}>
                    <TrailerPlayer book={book} look={look} variant="shelf" active kids={kids} />
                  </div>
                ) : (
                  <Link href={href} className={styles.coverLink}>
                    <BookCover
                      bookId={book.id}
                      title={book.title}
                      author={book.author}
                      theme={theme}
                      size="small"
                      popular={book.popular}
                      kids={kids || book.kids}
                    />
                  </Link>
                )}
                <Link href={href} className={styles.caption}>
                  <span className={styles.bookTitle}>{book.title.split(/[;:]/)[0]}</span>
                  <span className={styles.bookAuthor}>{book.author}</span>
                </Link>
              </li>
            );
          })}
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

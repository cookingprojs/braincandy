"use client";

import { coverThemeFor } from "@/lib/covers/palette";
import { HeadingDecor } from "@/components/brand/HeadingDecor";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import type { FeedBook, FeedResponse } from "@/components/discover/types";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { ThemeLook } from "@/lib/themes/themes";
import styles from "./MoreToDiscover.module.css";

const PAGE_SIZE = 18;
const RETRY_MS = 5_000;

/**
 * Endless grid at the bottom of the desktop home. It loads the next page of the theme's
 * feed when the reader nears the end, so there is always more to discover.
 */
export function MoreToDiscover({ look, startOffset }: { look: ThemeLook; startOffset: number }) {
  const [books, setBooks] = useState<FeedBook[]>([]);
  const [nextOffset, setNextOffset] = useState<number | null>(startOffset);
  const [filling, setFilling] = useState(false);
  const loading = useRef(false);
  const sentinel = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (loading.current || nextOffset === null) return;
    loading.current = true;
    try {
      const response = await fetch(`/api/feed?offset=${nextOffset}&limit=${PAGE_SIZE}`);
      if (!response.ok) throw new Error(String(response.status));
      const page = (await response.json()) as FeedResponse;
      setBooks((current) => {
        const known = new Set(current.map((b) => b.id));
        return [...current, ...page.books.filter((b) => !known.has(b.id))];
      });
      setNextOffset(page.nextOffset ?? (page.filling ? nextOffset + page.books.length : null));
      setFilling(page.filling && page.nextOffset === null);
    } catch {
      // Leave the offset unchanged; the next scroll tries again.
    } finally {
      loading.current = false;
    }
  }, [nextOffset]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => entries[0]?.isIntersecting && void loadMore(), {
      rootMargin: "0px 0px 600px 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore]);

  // While the catalog is still growing, look again shortly.
  useEffect(() => {
    if (!filling) return;
    const timer = setTimeout(loadMore, RETRY_MS);
    return () => clearTimeout(timer);
  }, [filling, loadMore, books.length]);

  const theme = coverThemeFor(look);
  return (
    <section className={styles.section} aria-labelledby="more-to-discover">
      <h2 id="more-to-discover" className={styles.title}>
        More to discover
        <HeadingDecor text="More to discover" />
      </h2>
      <ul className={styles.grid}>
        {books.map((book) => (
          <li key={book.id} onPointerEnter={() => prefetchOpening(book.id)}>
            <Link href={`/book/${encodeURIComponent(book.id)}`} className={styles.link}>
              <BookCover
                bookId={book.id}
                title={book.title}
                author={book.author}
                theme={theme}
                size="small"
                popular={book.popular}
              />
              <span className={styles.bookTitle}>{book.title.split(/[;:]/)[0]}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div ref={sentinel} aria-hidden="true" />
      {nextOffset === null && !filling && books.length > 0 ? (
        <p className={styles.end}>You’re all caught up. New stories are added every day.</p>
      ) : null}
    </section>
  );
}

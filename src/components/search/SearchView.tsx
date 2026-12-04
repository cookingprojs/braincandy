"use client";

import { StartReadingLink } from "@/components/reader/StartReadingLink";

import { coverThemeFor } from "@/lib/covers/palette";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import type { FeedBook } from "@/components/discover/types";
import { prefetchOpening } from "@/lib/reading/prefetch";
import type { ThemeLook } from "@/lib/themes/themes";
import styles from "./SearchView.module.css";

interface SearchResponse {
  books: FeedBook[];
  pending: number;
}

const DEBOUNCE_MS = 250;
const REFRESH_MS = 5_000;
const MAX_REFRESHES = 3;

/**
 * Search by title or author. Results that are ready show at once. When more matches are
 * on the way, the search refreshes itself a few times so they appear without another tap.
 */
export function SearchView({ initialQuery, look }: { initialQuery: string; look: ThemeLook }) {
  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [waitingForMore, setWaitingForMore] = useState(false);
  const refreshes = useRef(0);

  useEffect(() => {
    const text = query.trim();
    const url = new URL(window.location.href);
    if (text) url.searchParams.set("q", text);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
    if (text.length < 2) return;

    refreshes.current = 0;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    const run = async () => {
      setStatus((s) => (s === "idle" && refreshes.current > 0 ? s : "loading"));
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(text)}`, { signal: controller.signal });
        if (!response.ok) throw new Error(String(response.status));
        const data = (await response.json()) as SearchResponse;
        setResult(data);
        setStatus("idle");
        const more = data.pending > 0 && refreshes.current < MAX_REFRESHES;
        setWaitingForMore(more);
        if (more) {
          refreshes.current++;
          timer = setTimeout(run, REFRESH_MS);
        }
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    };

    timer = setTimeout(run, DEBOUNCE_MS);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [query]);

  const theme = coverThemeFor(look);
  // Results only apply to a query long enough to search.
  const shown = query.trim().length >= 2 ? result : null;
  const books = shown?.books ?? [];

  return (
    <div className={styles.view}>
      <form className={styles.form} role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="search" className="visually-hidden">
          Search by title or author
        </label>
        <input
          id="search"
          className={styles.input}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author"
          autoComplete="off"
          autoFocus
          maxLength={100}
        />
      </form>

      <p className={styles.status} role="status" aria-live="polite">
        {status === "loading" && books.length === 0
          ? "Searching…"
          : status === "error"
            ? "Search is unavailable right now. Please try again shortly."
            : shown && books.length === 0 && !waitingForMore
              ? `No books found for “${query.trim()}”.`
              : shown && waitingForMore
                ? "More results are on the way."
                : ""}
      </p>

      <ul className={styles.results}>
        {books.map((book) => (
          <li key={book.id} className={styles.result} onPointerEnter={() => prefetchOpening(book.id)}>
            <Link
              href={`/book/${encodeURIComponent(book.id)}`}
              className={styles.coverLink}
              aria-hidden="true"
              tabIndex={-1}
            >
              <BookCover
                bookId={book.id}
                title={book.title}
                author={book.author}
                theme={theme}
                size="small"
                popular={book.popular}
              />
            </Link>
            <div className={styles.info}>
              <Link href={`/book/${encodeURIComponent(book.id)}`} className={styles.title}>
                {book.title.split(/[;:]/)[0]}
              </Link>
              <span className={styles.author}>{book.author}</span>
              {book.description ? <span className={styles.description}>{book.description}</span> : null}
              <span className={styles.actions}>
                <StartReadingLink className={styles.read} bookId={book.id}>
                  Start reading
                </StartReadingLink>
                <Link href={`/book/${encodeURIComponent(book.id)}`} className={styles.about}>
                  About this book
                </Link>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

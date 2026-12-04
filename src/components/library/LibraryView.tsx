"use client";

import { coverThemeFor } from "@/lib/covers/palette";
import { useTreats } from "@/lib/reading/treats";
import { TasteBox } from "@/components/discover/TasteBox";

import { HeadingDecor } from "@/components/brand/HeadingDecor";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BookCover } from "@/components/covers/BookCover";
import { useSavedBooks } from "@/lib/library/saved";
import { isOwnBook } from "@/lib/library/own-books";
import { progressSnapshot, type ReadingProgress } from "@/lib/reading/progress";
import type { ThemeLook } from "@/lib/themes/themes";
import { OwnBooksShelf } from "./OwnBooksShelf";
import { formatBytes, useDownloads } from "@/lib/library/downloads";
import styles from "./LibraryView.module.css";

type InProgress = ReadingProgress & { bookId: string };
const NO_PROGRESS: InProgress[] = [];

function subscribeToStorage(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function Shelf({ title, children, empty }: { title: string; children: React.ReactNode[]; empty: string }) {
  return (
    <section className={styles.shelf} aria-label={title}>
      <h2 className={styles.heading}>
        {title}
        <HeadingDecor text={title} />
      </h2>
      {children.length ? <ul className={styles.grid}>{children}</ul> : <p className={styles.empty}>{empty}</p>}
    </section>
  );
}

/**
 * The reader's library, kept in this browser: books in progress (most recent first) and
 * saved books. No account is needed.
 */
export function LibraryView({ look }: { look: ThemeLook }) {
  const saved = useSavedBooks();
  const downloads = Object.entries(useDownloads()).sort((a, b) => b[1].at - a[1].at);
  // Books read to the end move from "Continue reading" to "Completed".
  const treats = useTreats();
  const done = (id: string) => treats.books[id]?.finished === true;
  const reading = useSyncExternalStore(subscribeToStorage, progressSnapshot, () => NO_PROGRESS).filter(
    (p) => p.title && !done(p.bookId),
  );
  const completed = Object.entries(treats.books).filter(([, b]) => b.finished);
  const theme = coverThemeFor(look);

  return (
    <div className={styles.view}>
      <h1 className={styles.title}>
        Library
        <HeadingDecor text="Library" />
      </h1>
      <div className={styles.taste}>
        <TasteBox />
      </div>
      <Shelf title="Continue reading" empty="Books you start reading appear here.">
        {reading.map((p) => (
          <li key={p.bookId}>
            <Link
              href={`/${isOwnBook(p.bookId) ? "mine" : "read"}/${encodeURIComponent(p.bookId)}`}
              className={styles.book}
            >
              <BookCover bookId={p.bookId} title={p.title ?? ""} author={p.author ?? ""} theme={theme} size="small" />
              <span className={styles.bookTitle}>{p.title?.split(/[;:]/)[0]}</span>
              <span className={styles.bookMeta}>Chapter {p.chapter + 1}</span>
            </Link>
          </li>
        ))}
      </Shelf>
      {/* The reader's own books, with Add your own book, right under what they are reading. */}
      <OwnBooksShelf theme={theme} />
      {completed.length ? (
        <Shelf title="Completed" empty="">
          {completed.map(([id, b]) => (
            <li key={id}>
              <Link href={`/${isOwnBook(id) ? "mine" : "book"}/${encodeURIComponent(id)}`} className={styles.book}>
                <BookCover bookId={id} title={b.title} author={b.author} theme={theme} size="small" />
                <span className={styles.bookTitle}>{b.title.split(/[;:]/)[0]}</span>
                <span className={styles.bookMeta}>Finished</span>
              </Link>
            </li>
          ))}
        </Shelf>
      ) : null}
      <Shelf title="Saved" empty="Tap the bookmark on any book to save it here.">
        {saved.map((b) => (
          <li key={b.id}>
            <Link href={`/book/${encodeURIComponent(b.id)}`} className={styles.book}>
              <BookCover bookId={b.id} title={b.title} author={b.author} theme={theme} size="small" />
              <span className={styles.bookTitle}>{b.title.split(/[;:]/)[0]}</span>
              <span className={styles.bookMeta}>{b.author}</span>
            </Link>
          </li>
        ))}
      </Shelf>
      <Shelf title="Downloaded" empty="Download a book from its Contents panel to read it without a connection.">
        {downloads.map(([id, d]) => (
          <li key={id}>
            <Link href={`/read/${encodeURIComponent(id)}`} className={styles.book}>
              <BookCover bookId={id} title={d.title} author={d.author} theme={theme} size="small" />
              <span className={styles.bookTitle}>{d.title.split(/[;:]/)[0]}</span>
              <span className={styles.bookMeta}>Offline · {formatBytes(d.bytes)}</span>
            </Link>
          </li>
        ))}
      </Shelf>
    </div>
  );
}

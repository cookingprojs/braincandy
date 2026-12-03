"use client";

import type { CoverTheme } from "@/lib/covers/palette";
import { HeadingDecor } from "@/components/brand/HeadingDecor";
import Link from "next/link";
import { Trash2, Upload } from "@/components/brand/icons";
import { BookCover } from "@/components/covers/BookCover";
import { removeOwnBook, useOwnBooks } from "@/lib/library/own-books";
import { useImportOwnBook } from "./useImportOwnBook";
import styles from "./LibraryView.module.css";

/**
 * Books the reader already owns, added from a file (PDF, EPUB, Word, text) when a book is not
 * in the public-domain catalog. They are read with every BrainCandy mode, including Candy,
 * and stay on this device only.
 */
export function OwnBooksShelf({ theme }: { theme: CoverTheme }) {
  const books = useOwnBooks();
  const { status, pick, inputProps } = useImportOwnBook();

  return (
    <section className={styles.shelf} aria-label="Your own books" id="your-own-books">
      <h2 className={styles.heading}>
        Your own books
        <HeadingDecor text="Your own books" />
      </h2>
      <p className={styles.empty}>
        Have a book that is not in our library? Add your own copy (PDF, EPUB, Word, or text) and read it with every
        mode, including Candy. It stays on this device and is never uploaded.
      </p>
      <div className={styles.addRow}>
        <button type="button" className={styles.addButton} onClick={pick}>
          <Upload aria-hidden="true" size={18} /> Add a book
        </button>
        <input {...inputProps} />
        <p className={status?.kind === "error" ? styles.error : styles.statusText} role="status" aria-live="polite">
          {status?.text ?? ""}
        </p>
      </div>
      {books && books.length > 0 ? (
        <ul className={styles.grid}>
          {books.map((b) => (
            <li key={b.id} className={styles.ownItem}>
              <Link href={`/mine/${encodeURIComponent(b.id)}`} className={styles.book}>
                <BookCover bookId={b.id} title={b.title} author={b.author} theme={theme} size="small" />
                <span className={styles.bookTitle}>{b.title}</span>
                <span className={styles.bookMeta}>{b.author || `${b.chapterCount} chapters`}</span>
              </Link>
              <button
                type="button"
                className={styles.remove}
                onClick={() => void removeOwnBook(b.id)}
                aria-label={`Remove ${b.title} from this device`}
              >
                <Trash2 aria-hidden="true" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

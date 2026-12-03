"use client";

import Link from "next/link";
import { Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { BookCover } from "@/components/covers/BookCover";
import { importFile, ImportError } from "@/lib/library/import";
import { addOwnBook, removeOwnBook, useOwnBooks } from "@/lib/library/own-books";
import styles from "./LibraryView.module.css";

/**
 * Books the reader already owns, added from a file (plain text or EPUB) when a book is not
 * in the public-domain catalog. They are read with every BrainCandy mode, including Candy,
 * and stay on this device only.
 */
export function OwnBooksShelf({ theme }: { theme: "kiroween" | "standard" }) {
  const books = useOwnBooks();
  const input = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{ kind: "busy" | "error" | "done"; text: string } | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus({ kind: "busy", text: `Adding ${file.name}…` });
    try {
      const book = await importFile(file);
      await addOwnBook(book);
      setStatus({ kind: "done", text: `Added ${book.title}.` });
    } catch (e) {
      setStatus({
        kind: "error",
        text: e instanceof ImportError ? e.message : "This file could not be added. Try a plain text or EPUB file.",
      });
    } finally {
      if (input.current) input.current.value = "";
    }
  };

  return (
    <section className={styles.shelf} aria-label="Your own books">
      <h2 className={styles.heading}>Your own books</h2>
      <p className={styles.empty}>
        Have a book that is not in our library? Add your own copy (plain text or EPUB without DRM) and read it with
        every mode, including Candy. It stays on this device and is never uploaded.
      </p>
      <div className={styles.addRow}>
        <button type="button" className={styles.addButton} onClick={() => input.current?.click()}>
          <Upload aria-hidden="true" size={18} /> Add a book
        </button>
        <input
          ref={input}
          type="file"
          accept=".txt,.epub,text/plain,application/epub+zip"
          className="visually-hidden"
          aria-label="Choose a book file"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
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

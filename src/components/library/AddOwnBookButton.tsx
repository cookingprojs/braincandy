"use client";

import { BookPlus } from "@/components/brand/icons";
import { useRouter } from "next/navigation";
import { useImportOwnBook } from "./useImportOwnBook";
import styles from "./AddOwnBookButton.module.css";

/**
 * "Add your own book": opens a file the reader owns (PDF, EPUB, Word, text) straight into the
 * reader. The book stays on their device. `variant` sets the size: a labelled button under
 * the featured trailer, or an icon in the header.
 */
export function AddOwnBookButton({ variant, className }: { variant: "button" | "icon"; className?: string }) {
  const router = useRouter();
  const { status, pick, inputProps } = useImportOwnBook((book) => router.push(`/mine/${encodeURIComponent(book.id)}`));
  return (
    <>
      {variant === "button" ? (
        <button type="button" className={styles.button} onClick={pick}>
          <BookPlus aria-hidden="true" size={20} />
          <span>Add your own book</span>
        </button>
      ) : (
        <button
          type="button"
          className={className ?? styles.icon}
          onClick={pick}
          aria-label="Add your own book"
          title="Add your own book"
        >
          <BookPlus aria-hidden="true" size={20} strokeWidth={1.8} />
        </button>
      )}
      <input {...inputProps} />
      {status?.kind === "error" || status?.kind === "busy" ? (
        <p className={styles.status} role="status">
          {status.text}
        </p>
      ) : null}
    </>
  );
}

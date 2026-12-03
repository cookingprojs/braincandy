"use client";

import { CloudDownload, Trash2 } from "@/components/brand/icons";
import { useState, useSyncExternalStore } from "react";
import { isOwnBook } from "@/lib/library/own-books";
import { downloadBook, downloadsSupported, formatBytes, removeDownload, useDownloads } from "@/lib/library/downloads";
import styles from "./ContentsPanel.module.css";

const noSubscribe = () => () => {};

/** Download a book for reading without a connection, see its size, or remove it. */
export function OfflineControl({
  book,
}: {
  book: { id: string; title: string; author: string; chapterCount: number };
}) {
  const supported = useSyncExternalStore(noSubscribe, downloadsSupported, () => false);
  const downloads = useDownloads();
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const saved = downloads[book.id];

  if (isOwnBook(book.id))
    return <p className={styles.empty}>This book is stored on your device, so it already works offline.</p>;
  if (!supported || book.chapterCount === 0) return null;

  const start = async () => {
    setError("");
    setProgress(0);
    try {
      await downloadBook(book, setProgress);
    } catch {
      setError("The download stopped. Check your connection and try again; it continues where it left off.");
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className={styles.offline}>
      {saved ? (
        <>
          <p className={styles.empty}>Available offline · {formatBytes(saved.bytes)}</p>
          <button
            type="button"
            className={styles.remove}
            onClick={() => void removeDownload(book.id)}
            aria-label="Remove the download"
          >
            <Trash2 aria-hidden="true" size={18} />
          </button>
        </>
      ) : progress !== null ? (
        <p className={styles.empty} role="status">
          Downloading chapter {progress} of {book.chapterCount}…
        </p>
      ) : (
        <button type="button" className={styles.download} onClick={() => void start()}>
          <CloudDownload aria-hidden="true" size={18} /> Download for offline reading
        </button>
      )}
      {error ? (
        <p className={styles.empty} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

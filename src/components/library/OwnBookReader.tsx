"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Reader } from "@/components/reader/Reader";
import { getOwnBook, isOwnBook } from "@/lib/library/own-books";
import styles from "./OwnBookReader.module.css";

/** Loads an own book's title from this device, then opens it in the reader like any other book. */
export function OwnBookReader({ id }: { id: string }) {
  const [found, setMeta] = useState<{ title: string; author: string } | null | "missing">(null);
  const valid = isOwnBook(id);
  const meta = valid ? found : "missing";
  useEffect(() => {
    if (!valid) return;
    getOwnBook(id)
      .then((book) => setMeta(book ? { title: book.title, author: book.author } : "missing"))
      .catch(() => setMeta("missing"));
  }, [id, valid]);

  if (meta === "missing")
    return (
      <main className={styles.status}>
        <p>This book is not on this device. Books you add stay on the device you added them on.</p>
        <Link href="/library">Go to your library</Link>
      </main>
    );
  if (!meta)
    return (
      <main className={styles.status} role="status">
        Opening your book…
      </main>
    );
  return <Reader bookId={id} title={meta.title} author={meta.author} />;
}

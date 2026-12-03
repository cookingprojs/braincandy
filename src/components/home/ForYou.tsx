"use client";

import { useEffect, useState } from "react";
import { TasteBox } from "@/components/discover/TasteBox";
import type { FeedBook, FeedResponse } from "@/components/discover/types";
import { feedUrl, useTaste } from "@/lib/recommend/taste-store";
import type { ThemeLook } from "@/lib/themes/themes";
import { ShelfRow } from "./ShelfRow";
import styles from "./ForYou.module.css";

const ROW = 24;

/**
 * The desktop home's "What would you like to read?" box and, once the reader has said, a
 * "Picked for you" row with the books that fit best.
 */
export function ForYou({ look }: { look: ThemeLook }) {
  const taste = useTaste();
  const [picked, setPicked] = useState<{ taste: string; books: FeedBook[] } | null>(null);
  useEffect(() => {
    if (!taste) return;
    let cancelled = false;
    void fetch(feedUrl(0, ROW, taste))
      .then((r) => (r.ok ? (r.json() as Promise<FeedResponse>) : null))
      .then((page) => !cancelled && page && setPicked({ taste, books: page.books }))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [taste]);
  const books = taste && picked?.taste === taste ? picked.books : [];
  return (
    <>
      <div className={styles.box}>
        <TasteBox />
      </div>
      {books.length ? <ShelfRow key={taste} index={0} title="Picked for you" books={books} look={look} /> : null}
    </>
  );
}

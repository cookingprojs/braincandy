"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Search } from "@/components/brand/icons";
import type { Chapter } from "@/lib/content/types";
import type { BlockPosition } from "@/lib/reading/position";
import { MAX_HITS, MIN_QUERY, searchChapters } from "@/lib/reading/search";
import { loadedChapters, loadWholeBook } from "@/lib/reading/whole-book";
import type { ContentsEntry } from "./useBookChapters";
import { ReaderSheet, closeSheet } from "./ReaderSheet";
import styles from "./SearchPanel.module.css";

type Whole = { kind: "idle" } | { kind: "loading"; done: number } | { kind: "done" } | { kind: "failed" };

/**
 * Search inside the book. It searches the chapters already open at once, and on request the
 * whole book, which loads chapter by chapter with results appearing as it goes. Each result
 * shows the words around the match and opens the book at that place.
 */
export function SearchPanel({
  bookId,
  chapters,
  contents,
  onOpen,
  onClose,
}: {
  bookId: string;
  chapters: Chapter[];
  contents: ContentsEntry[];
  onOpen: (place: BlockPosition) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const [extra, setExtra] = useState<Chapter[]>(() => loadedChapters(bookId));
  const [whole, setWhole] = useState<Whole>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const corpus = useMemo(() => {
    const byIndex = new Map<number, Chapter>();
    for (const c of [...extra, ...chapters]) byIndex.set(c.index, c);
    return [...byIndex.values()];
  }, [extra, chapters]);
  const complete = contents.length > 0 && corpus.length >= contents.length;
  const hits = useMemo(() => searchChapters(corpus, deferred), [corpus, deferred]);
  const titleOf = (index: number) => contents.find((c) => c.index === index)?.title ?? `Chapter ${index + 1}`;

  const searchWholeBook = () => {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setWhole({ kind: "loading", done: 0 });
    void loadWholeBook(
      bookId,
      contents.length,
      chapters,
      (chapter, done) => {
        setExtra((current) => (current.some((c) => c.index === chapter.index) ? current : [...current, chapter]));
        setWhole({ kind: "loading", done });
      },
      controller.signal,
    ).then(
      () => !controller.signal.aborted && setWhole({ kind: "done" }),
      () => !controller.signal.aborted && setWhole({ kind: "failed" }),
    );
  };

  const searching = deferred.trim().length >= MIN_QUERY;
  const scope = complete ? "in this book" : "in the chapters opened so far";

  return (
    <ReaderSheet id="reader-search" title="Search in book" closeLabel="Close search" onClose={onClose} haunt="spider">
      <label className={styles.field}>
        <Search aria-hidden="true" size={18} />
        <input
          className={styles.input}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Words or a name"
          aria-label="Search in book"
          autoFocus
          enterKeyHint="search"
        />
      </label>

      {searching ? (
        <p className={styles.summary} role="status">
          {hits.length === 0
            ? `No matches ${scope}.`
            : `${hits.length >= MAX_HITS ? `First ${MAX_HITS}` : hits.length} ${hits.length === 1 ? "place" : "places"} ${scope}.`}
        </p>
      ) : null}

      {!complete ? (
        whole.kind === "loading" ? (
          <p className={styles.summary} role="status">
            Loading chapter {whole.done} of {contents.length}…
          </p>
        ) : (
          <button type="button" className={styles.whole} onClick={searchWholeBook}>
            {whole.kind === "failed" ? "Try the whole book again" : "Search the whole book"}
          </button>
        )
      ) : null}
      {whole.kind === "failed" ? (
        <p className={styles.summary} role="alert">
          Some chapters did not load. Check your connection and try again.
        </p>
      ) : null}

      {searching && hits.length > 0 ? (
        <ol className={styles.results}>
          {hits.map((hit) => (
            <li key={`${hit.chapter}-${hit.block}-${hit.before.length}-${hit.after.length}`}>
              <button
                type="button"
                className={styles.hit}
                onClick={(e) => {
                  onOpen({ chapter: hit.chapter, block: hit.block });
                  closeSheet(e.currentTarget);
                }}
              >
                <span className={styles.excerpt}>
                  {hit.before}
                  <mark className={styles.mark}>{hit.match}</mark>
                  {hit.after}
                </span>
                <span className={styles.where}>{titleOf(hit.chapter)}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </ReaderSheet>
  );
}

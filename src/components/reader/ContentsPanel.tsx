"use client";

import { HeadingDecor } from "@/components/brand/HeadingDecor";
import { Bookmark as BookmarkIcon, Trash2 } from "@/components/brand/icons";
import type { Bookmark } from "@/lib/reading/bookmarks";
import { closeSheet, ReaderSheet } from "./ReaderSheet";
import type { BlockPosition } from "./readerView";
import type { ContentsEntry } from "./useBookChapters";
import { OfflineControl } from "./OfflineControl";
import styles from "./ContentsPanel.module.css";

export interface ReaderTool {
  label: string;
  icon: React.ReactNode;
  pressed: boolean;
  onClick: () => void;
}

interface ContentsPanelProps {
  /** Reading tools that do not fit in the phone toolbar. */
  tools: ReaderTool[];
  book: { id: string; title: string; author: string };
  contents: ContentsEntry[];
  bookmarks: Bookmark[];
  currentChapter: number;
  onOpen: (place: BlockPosition) => void;
  onRemoveBookmark: (place: BlockPosition) => void;
  onClose: () => void;
  /** The reader's own audio for this book (audiobook and playlist). */
  audio?: React.ReactNode;
}

/** The book's bookmarks and chapters. Choosing one opens the book there. */
export function ContentsPanel({
  tools,
  book,
  contents,
  bookmarks,
  currentChapter,
  onOpen,
  onRemoveBookmark,
  onClose,
  audio,
}: ContentsPanelProps) {
  const chapterTitle = (index: number) => contents.find((c) => c.index === index)?.title ?? "";
  const open = (place: BlockPosition) => (e: React.MouseEvent<HTMLElement>) => {
    onOpen(place);
    closeSheet(e.currentTarget);
  };

  return (
    <ReaderSheet id="reader-contents" title="Menu" closeLabel="Close menu" onClose={onClose} haunt="cat">
      {tools.length ? (
        <div className={styles.tools} role="group" aria-label="Reading tools">
          {tools.map((t) => (
            <button
              key={t.label}
              type="button"
              className={styles.tool}
              aria-pressed={t.pressed}
              onClick={(e) => {
                t.onClick();
                closeSheet(e.currentTarget);
              }}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      ) : null}
      {audio}
      <section aria-labelledby="offline-heading">
        <h3 id="offline-heading" className={styles.heading}>
          Offline
          <HeadingDecor text="Offline" />
        </h3>
        <OfflineControl book={{ ...book, chapterCount: contents.length }} />
      </section>
      <section aria-labelledby="bookmarks-heading">
        <h3 id="bookmarks-heading" className={styles.heading}>
          Bookmarks
          <HeadingDecor text="Bookmarks" />
        </h3>
        {bookmarks.length === 0 ? (
          <p className={styles.empty}>
            No bookmarks yet. Tap <BookmarkIcon aria-label="the bookmark button" size={14} /> to mark your place.
          </p>
        ) : (
          <ul className={styles.list}>
            {bookmarks.map((b) => (
              <li key={`${b.chapter}:${b.block}`} className={styles.bookmark}>
                <button type="button" className={styles.entry} onClick={open(b)}>
                  <span className={styles.excerpt}>{b.excerpt || chapterTitle(b.chapter)}</span>
                  <span className={styles.where}>{chapterTitle(b.chapter)}</span>
                </button>
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => onRemoveBookmark(b)}
                  aria-label={`Remove bookmark in ${chapterTitle(b.chapter)}`}
                >
                  <Trash2 aria-hidden="true" size={18} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      {contents.length > 1 ? (
        <section aria-labelledby="chapters-heading">
          <h3 id="chapters-heading" className={styles.heading}>
            Chapters
            <HeadingDecor text="Chapters" />
          </h3>
          <ol className={styles.list}>
            {contents.map((c) => (
              <li key={c.index}>
                <button
                  type="button"
                  className={styles.entry}
                  aria-current={c.index === currentChapter ? "location" : undefined}
                  onClick={open({ chapter: c.index, block: 0 })}
                >
                  <span className={styles.excerpt}>{c.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </ReaderSheet>
  );
}

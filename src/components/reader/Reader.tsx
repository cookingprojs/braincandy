"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, Highlighter, TableOfContents, Type } from "lucide-react";
import { excerptOf, useBookmarks } from "@/lib/reading/bookmarks";
import { loadProgress, saveProgress } from "@/lib/reading/progress";
import { useReaderSettings } from "@/lib/reading/settings";
import { ContentsPanel } from "./ContentsPanel";
import { FollowAlongBar } from "./FollowAlongBar";
import { PageView } from "./PageView";
import { ReaderSettingsPanel } from "./ReaderSettingsPanel";
import { ScrollView } from "./ScrollView";
import type { BlockPosition, OpenTarget, ReaderViewHandle } from "./readerView";
import { useAutoHide } from "./useAutoHide";
import { useBookChapters } from "./useBookChapters";
import { useFollowAlong } from "./useFollowAlong";
import styles from "./Reader.module.css";

interface ReaderProps {
  bookId: string;
  title: string;
  author: string;
}

const SAVE_DELAY_MS = 600;

/**
 * The reader: toolbar, settings, follow-along, and the reading mode chosen in settings
 * (scroll or pages). Both modes share one reading position, which is saved in the browser
 * and restored on the next visit, so switching modes or coming back keeps the place.
 */
export function Reader({ bookId, title, author }: ReaderProps) {
  const { chapters, contents, state, openAt, openAtStart, appendNext, finished } = useBookChapters(bookId);
  const settings = useReaderSettings();
  const { hidden, onPageTap } = useAutoHide();
  const [panel, setPanel] = useState<"settings" | "contents" | null>(null);
  const { bookmarks, add: addBookmark, remove: removeBookmark } = useBookmarks(bookId);
  const [current, setCurrent] = useState<BlockPosition>({ chapter: 0, block: 0 });
  const [target, setTarget] = useState<OpenTarget | null>(null);
  const [shownLayout, setShownLayout] = useState(settings.layout);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const view = useRef<ReaderViewHandle | null>(null);
  const follow = useFollowAlong(chapters, view, finished);

  // Switching between scroll and pages opens the new mode at the current place.
  if (shownLayout !== settings.layout) {
    setShownLayout(settings.layout);
    if (chapters.length > 0) setTarget({ ...current, key: (target?.key ?? 0) + 1 });
  }

  // Open the book where the reader left off.
  useEffect(() => {
    const saved = loadProgress(bookId);
    const open = (position: BlockPosition) => setTarget((t) => ({ ...position, key: (t?.key ?? 0) + 1 }));
    if (!saved) {
      void openAtStart();
      return;
    }
    void openAt(saved.chapter).then((ok) => {
      if (ok) open({ chapter: saved.chapter, block: saved.block });
      else void openAtStart();
    });
  }, [bookId, openAt, openAtStart]);

  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    [],
  );

  // Save the place after the reader pauses on it.
  const onPosition = useCallback(
    (position: BlockPosition) => {
      setCurrent(position);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => saveProgress(bookId, position, { title, author }), SAVE_DELAY_MS);
    },
    [bookId, title, author],
  );

  const { interrupt } = follow;
  const followActive = follow.active;
  const onManualMove = useCallback(() => {
    if (followActive) interrupt();
  }, [followActive, interrupt]);

  const openPlace = useCallback(
    (place: BlockPosition) => {
      void openAt(place.chapter).then((ok) => ok && setTarget((t) => ({ ...place, key: (t?.key ?? 0) + 1 })));
    },
    [openAt],
  );

  const marked = bookmarks.some((b) => b.chapter === current.chapter && b.block === current.block);
  const toggleBookmark = () => {
    if (marked) return removeBookmark(current);
    const block = chapters.find((c) => c.index === current.chapter)?.blocks[current.block];
    addBookmark(current, block && block.kind !== "break" ? excerptOf(block.text) : "");
  };

  const chapterTitle = contents.find((c) => c.index === current.chapter)?.title;
  const readingStyle = {
    "--reading-size": `${settings.fontSize}px`,
    "--reading-leading": settings.lineHeight,
    "--reading-gap": `${settings.paragraphSpacing}em`,
    "--reading-font": settings.font === "sans" ? "var(--font-ui)" : "var(--font-reading)",
  } as React.CSSProperties;
  const paged = settings.layout === "page";
  const viewProps = {
    ref: view,
    chapters,
    target,
    highlight: follow.position,
    finished,
    title,
    author,
    onPosition,
    onManualMove,
  };

  return (
    <div
      className={`${styles.reader} ${styles[settings.width]} ${paged ? styles.paged : ""}`}
      data-reader-theme={settings.theme}
      data-following={follow.active || undefined}
      style={readingStyle}
      onClick={onPageTap}
    >
      <header className={`${styles.toolbar} ${hidden ? styles.toolbarHidden : ""}`}>
        <Link href="/" className={styles.back} aria-label="Back to discover">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d="M15 5l-7 7 7 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
        <div className={styles.heading}>
          <span className={styles.bookTitle}>{title}</span>
          {chapterTitle ? <span className={styles.chapterTitle}>{chapterTitle}</span> : null}
        </div>
        <button
          type="button"
          className={styles.toolButton}
          onClick={() => setPanel("contents")}
          aria-label="Contents and bookmarks"
          title="Contents and bookmarks"
        >
          <TableOfContents aria-hidden="true" size={20} />
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={toggleBookmark}
          disabled={chapters.length === 0}
          aria-pressed={marked}
          aria-label="Bookmark this place"
          title={marked ? "Remove bookmark" : "Bookmark this place"}
        >
          {marked ? <BookmarkCheck aria-hidden="true" size={20} /> : <Bookmark aria-hidden="true" size={20} />}
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={follow.active ? follow.stop : follow.start}
          aria-pressed={follow.active}
          aria-label="Follow along"
          title="Follow along"
        >
          <Highlighter aria-hidden="true" size={20} />
        </button>
        <button
          type="button"
          className={styles.toolButton}
          onClick={() => setPanel("settings")}
          aria-label="Reading settings"
          title="Reading settings"
        >
          <Type aria-hidden="true" size={20} />
        </button>
      </header>

      {chapters.length === 0 ? (
        <div className={styles.status} role="status">
          {state === "error" ? "This book is unavailable right now. Please try again shortly." : `Opening ${title}…`}
        </div>
      ) : paged ? (
        <PageView
          {...viewProps}
          chapterCount={contents.length}
          openChapter={openAt}
          layoutKey={`${settings.fontSize}|${settings.font}|${settings.lineHeight}|${settings.paragraphSpacing}|${settings.width}`}
        />
      ) : (
        <ScrollView {...viewProps} loadingMore={state === "loading"} appendNext={appendNext} />
      )}

      {follow.active ? (
        <FollowAlongBar
          playing={follow.playing}
          pace={follow.pace}
          onPlay={follow.play}
          onPause={follow.pause}
          onPace={follow.setPace}
          onStop={follow.stop}
        />
      ) : null}
      {panel === "settings" ? <ReaderSettingsPanel onClose={() => setPanel(null)} /> : null}
      {panel === "contents" ? (
        <ContentsPanel
          contents={contents}
          bookmarks={bookmarks}
          currentChapter={current.chapter}
          onOpen={openPlace}
          onRemoveBookmark={removeBookmark}
          onClose={() => setPanel(null)}
        />
      ) : null}
    </div>
  );
}

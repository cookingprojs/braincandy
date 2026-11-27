"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Highlighter, Type } from "lucide-react";
import { loadProgress, saveProgress } from "@/lib/reading/progress";
import { useReaderSettings } from "@/lib/reading/settings";
import { ReaderSettingsPanel } from "./ReaderSettingsPanel";
import { useAutoHide } from "./useAutoHide";
import { FollowAlongBar } from "./FollowAlongBar";
import { InlineText } from "./InlineText";
import { SentenceText } from "./SentenceText";
import { useFollowAlong } from "./useFollowAlong";
import { useBookChapters } from "./useBookChapters";
import styles from "./ScrollReader.module.css";

interface ScrollReaderProps {
  bookId: string;
  title: string;
  author: string;
}

const SAVE_DELAY_MS = 600;

/**
 * Vertical-scroll reading mode. Chapters load as the reader approaches the end of the
 * current one. The block at the top of the screen is the reading position: it is saved and
 * restored on the next visit.
 */
export function ScrollReader({ bookId, title, author }: ScrollReaderProps) {
  const { chapters, contents, state, openAt, openAtStart, appendNext, finished } = useBookChapters(bookId);
  const [current, setCurrent] = useState<{ chapter: number; block: number }>({ chapter: 0, block: 0 });
  const restoreTarget = useRef<{ chapter: number; block: number } | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endSentinel = useRef<HTMLDivElement | null>(null);
  const currentRef = useRef(current);

  // The block just below the toolbar, read from the page itself so it is exact even right
  // after a scroll. Falls back to the last tracked position when the point lands in a gap.
  const topBlock = useCallback(() => {
    const el = document
      .elementFromPoint(window.innerWidth / 2, window.innerHeight * 0.2)
      ?.closest<HTMLElement>("[data-block]");
    if (el) return { chapter: Number(el.dataset.chapter), block: Number(el.dataset.block) };
    return currentRef.current;
  }, []);
  const follow = useFollowAlong(chapters, topBlock, finished);

  // Open the book where the reader left off.
  useEffect(() => {
    const saved = loadProgress(bookId);
    restoreTarget.current = saved ? { chapter: saved.chapter, block: saved.block } : null;
    if (!saved) {
      void openAtStart();
      return;
    }
    void openAt(saved.chapter).then((ok) => {
      if (!ok) void openAtStart();
    });
  }, [bookId, openAt, openAtStart]);

  // Scroll to the saved block once its chapter is on screen.
  useEffect(() => {
    const target = restoreTarget.current;
    if (!target || !chapters.some((c) => c.index === target.chapter)) return;
    document.getElementById(`b-${target.chapter}-${target.block}`)?.scrollIntoView({ block: "start" });
    restoreTarget.current = null;
  }, [chapters]);

  // Track the block at the top of the screen and save it after the reader pauses.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const el = visible.target as HTMLElement;
        const position = { chapter: Number(el.dataset.chapter), block: Number(el.dataset.block) };
        setCurrent(position);
        currentRef.current = position;
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => saveProgress(bookId, position, { title, author }), SAVE_DELAY_MS);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-block]").forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [bookId, chapters, title, author]);

  // Load the next chapter before the reader reaches the end of this one.
  useEffect(() => {
    const node = endSentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => entries[0]?.isIntersecting && void appendNext(), {
      rootMargin: "0px 0px 150% 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [appendNext, chapters]);

  const jumpTo = useCallback(
    (index: number) => {
      restoreTarget.current = { chapter: index, block: 0 };
      void openAt(index).then(() => window.scrollTo({ top: 0 }));
    },
    [openAt],
  );

  const chapterTitle = contents.find((c) => c.index === current.chapter)?.title;
  const settings = useReaderSettings();
  const { hidden, onPageTap } = useAutoHide();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const readingStyle = {
    "--reading-size": `${settings.fontSize}px`,
    "--reading-leading": settings.lineHeight,
    "--reading-gap": `${settings.paragraphSpacing}em`,
    "--reading-font": settings.font === "sans" ? "var(--font-ui)" : "var(--font-reading)",
  } as React.CSSProperties;

  return (
    <div
      className={`${styles.reader} ${styles[settings.width]}`}
      data-reader-theme={settings.theme}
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
        {contents.length > 1 ? (
          <label className={styles.contents}>
            <span className="visually-hidden">Go to chapter</span>
            <select value={current.chapter} onChange={(e) => jumpTo(Number(e.target.value))}>
              {contents.map((c) => (
                <option key={c.index} value={c.index}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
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
          className={styles.settingsButton}
          onClick={() => setSettingsOpen(true)}
          aria-label="Reading settings"
        >
          <Type aria-hidden="true" size={20} />
        </button>
      </header>

      <main className={styles.page}>
        {chapters.length === 0 ? (
          <div className={styles.status} role="status">
            {state === "error" ? "This book is unavailable right now. Please try again shortly." : `Opening ${title}…`}
          </div>
        ) : (
          chapters.map((chapter) => (
            <section key={chapter.index} className={styles.chapter} aria-label={chapter.title}>
              {chapter.blocks.map((block) => {
                const id = `b-${chapter.index}-${block.index}`;
                const data = { "data-chapter": chapter.index, "data-block": block.index };
                if (block.kind === "heading")
                  return (
                    <h2 key={id} id={id} className={styles.chapterHeading} {...data}>
                      <InlineText text={block.text} />
                    </h2>
                  );
                if (block.kind === "break") return <hr key={id} id={id} className={styles.sceneBreak} {...data} />;
                return (
                  <p key={id} id={id} className={styles.paragraph} {...data}>
                    <SentenceText
                      text={block.text}
                      blockId={id}
                      active={
                        follow.position?.chapter === chapter.index && follow.position.block === block.index
                          ? follow.position.sentence
                          : null
                      }
                    />
                  </p>
                );
              })}
            </section>
          ))
        )}
        <div ref={endSentinel} aria-hidden="true" />
        {state === "loading" && chapters.length > 0 ? <p className={styles.status}>Loading the next chapter…</p> : null}
        {finished ? (
          <footer className={styles.finished}>
            <p>The end of {title}</p>
            <p className={styles.byline}>{author}</p>
            <Link href="/" className={styles.next}>
              Find your next book
            </Link>
          </footer>
        ) : null}
      </main>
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
      {settingsOpen ? <ReaderSettingsPanel onClose={() => setSettingsOpen(false)} /> : null}
    </div>
  );
}

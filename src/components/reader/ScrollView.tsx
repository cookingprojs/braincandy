"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { BookEnd } from "./BookEnd";
import { ChapterBlocks } from "./ChapterBlocks";
import { sentenceElement, type BlockPosition, type ReaderViewHandle, type ReaderViewProps } from "./readerView";
import styles from "./ScrollView.module.css";

/** The highlighted sentence is kept this far down the screen while following along. */
const FOCUS_LINE = 0.38;
/**
 * The reading position is the highest block inside this band near the top of the screen.
 * It starts above the 6rem a block is scrolled to, so the block just opened always counts.
 */
const POSITION_BAND = "-10% 0px -70% 0px";
const TOP_LINE = 0.2;
/** Keys that scroll the page; pressing one counts as moving by hand. */
const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

interface ScrollViewProps extends ReaderViewProps {
  ref: Ref<ReaderViewHandle>;
  loadingMore: boolean;
  /** Loads the chapter after the last one shown. */
  appendNext(): void;
}

function blockOf(el: Element | null | undefined): BlockPosition | null {
  const block = el?.closest<HTMLElement>("[data-block]");
  return block ? { chapter: Number(block.dataset.chapter), block: Number(block.dataset.block) } : null;
}

/**
 * Scroll mode: the book as one long column. Chapters load as the reader nears the end of
 * the current one, and the block at the top of the screen is the reading position.
 */
export function ScrollView({
  ref,
  chapters,
  target,
  highlight,
  finished,
  title,
  author,
  onPosition,
  onManualMove,
  loadingMore,
  appendNext,
}: ScrollViewProps) {
  const endSentinel = useRef<HTMLDivElement | null>(null);
  const done = useRef<number | null>(null);
  const last = useRef<BlockPosition | null>(null);
  const autoScrolling = useRef(false);
  const release = useRef<ReturnType<typeof setTimeout> | null>(null);

  useImperativeHandle(
    ref,
    () => ({
      topBlock: () =>
        last.current ?? blockOf(document.elementFromPoint(window.innerWidth / 2, window.innerHeight * TOP_LINE)),
      reveal: (position) => {
        const el = sentenceElement(position);
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        const focus = window.innerHeight * FOCUS_LINE;
        if (Math.abs(top - focus) < window.innerHeight * 0.15) return;
        autoScrolling.current = true;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({ top: top - focus, behavior: reduce ? "auto" : "smooth" });
        if (release.current) clearTimeout(release.current);
        release.current = setTimeout(() => (autoScrolling.current = false), 700);
      },
      showMore: appendNext,
    }),
    [appendNext],
  );

  // Move to the requested place once its chapter is on screen.
  useEffect(() => {
    if (!target || done.current === target.key || !chapters.some((c) => c.index === target.chapter)) return;
    const el = document.getElementById(`b-${target.chapter}-${target.block}`);
    if (!el || (target.block === 0 && chapters[0]?.index === target.chapter)) {
      done.current = target.key;
      window.scrollTo({ top: 0 });
      return;
    }
    el.scrollIntoView({ block: "start" });
    // Near the end of a chapter the page may be too short to bring the block to the top.
    // Then try again once the next chapter is added below, unless the reader has moved on.
    const reachedTop = el.getBoundingClientRect().top < window.innerHeight * 0.25;
    if (reachedTop || finished) done.current = target.key;
    else {
      const giveUp = setTimeout(() => (done.current = target.key), 3000);
      return () => clearTimeout(giveUp);
    }
  }, [target, chapters, finished]);

  // Track the block at the top of the screen. Each callback only lists blocks that entered or
  // left the band, so the set of blocks inside it is kept here.
  useEffect(() => {
    const inside = new Set<HTMLElement>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inside.add(e.target as HTMLElement);
          else inside.delete(e.target as HTMLElement);
        }
        let top: HTMLElement | null = null;
        for (const el of inside) if (!top || el.getBoundingClientRect().top < top.getBoundingClientRect().top) top = el;
        const position = blockOf(top);
        if (!position) return;
        last.current = position;
        onPosition(position);
      },
      { rootMargin: POSITION_BAND },
    );
    document.querySelectorAll<HTMLElement>("[data-block]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters, onPosition]);

  // Load the next chapter before the reader reaches the end of this one.
  useEffect(() => {
    const node = endSentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => entries[0]?.isIntersecting && appendNext(), {
      rootMargin: "0px 0px 150% 0px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [appendNext, chapters]);

  // Scrolling by hand (wheel, touch, or keyboard) is reported so follow-along can pause.
  useEffect(() => {
    const onScrollInput = () => {
      if (!autoScrolling.current) onManualMove();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest("button, select, input, textarea, dialog")) return;
      if (SCROLL_KEYS.has(e.key)) onScrollInput();
    };
    window.addEventListener("wheel", onScrollInput, { passive: true });
    window.addEventListener("touchmove", onScrollInput, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onScrollInput);
      window.removeEventListener("touchmove", onScrollInput);
      window.removeEventListener("keydown", onKey);
      if (release.current) clearTimeout(release.current);
    };
  }, [onManualMove]);

  return (
    <main className={styles.page}>
      {chapters.map((chapter) => (
        <section key={chapter.index} className={styles.chapter} aria-label={chapter.title}>
          <ChapterBlocks chapter={chapter} highlight={highlight} />
        </section>
      ))}
      <div ref={endSentinel} aria-hidden="true" />
      {loadingMore ? <p className={styles.status}>Loading the next chapter…</p> : null}
      {finished ? <BookEnd title={title} author={author} /> : null}
    </main>
  );
}

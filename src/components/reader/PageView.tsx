"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { BookEnd } from "./BookEnd";
import { ChapterBlocks } from "./ChapterBlocks";
import { sentenceElement, type BlockPosition, type ReaderViewHandle, type ReaderViewProps } from "./readerView";
import styles from "./PageView.module.css";

/** Where to land once the shown chapter is laid out. */
type Landing = { at: "start" } | { at: "end" } | { at: "block"; block: number };

interface PageViewProps extends ReaderViewProps {
  ref: Ref<ReaderViewHandle>;
  /** Number of chapters in the book. */
  chapterCount: number;
  /** Loads a chapter that is not loaded yet. */
  openChapter(index: number): Promise<boolean>;
  /** Changes whenever a setting that moves text between pages changes. */
  layoutKey: string;
}

/** Edge zones of the page that turn back and forward when tapped. The middle shows or hides the toolbar. */
const EDGE = 0.3;
const SWIPE_PX = 50;
/** A burst of wheel or trackpad movement turns one page. */
const WHEEL_LOCK_MS = 600;

interface Metrics {
  step: number;
  count: number;
}

function measure(el: HTMLElement): Metrics {
  const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
  const step = el.clientWidth + gap;
  return { step, count: Math.max(1, Math.ceil((el.scrollWidth + gap) / step - 0.01)) };
}

/** The page an element starts on. Columns lay pages side by side, so this is its horizontal offset. */
function pageOf(node: Element, el: HTMLElement, step: number): number {
  const rect = node.getClientRects()[0] ?? node.getBoundingClientRect();
  return Math.max(0, Math.floor((rect.left - el.getBoundingClientRect().left + el.scrollLeft + 1) / step));
}

/** The reading position for a page: the first block that starts on it, or the one running onto it. */
function blockAtPage(el: HTMLElement, page: number, step: number): BlockPosition | null {
  let before: HTMLElement | null = null;
  for (const node of el.querySelectorAll<HTMLElement>("[data-block]")) {
    const p = pageOf(node, el, step);
    if (p === page) return { chapter: Number(node.dataset.chapter), block: Number(node.dataset.block) };
    if (p > page) break;
    before = node;
  }
  return before ? { chapter: Number(before.dataset.chapter), block: Number(before.dataset.block) } : null;
}

/**
 * Page mode: one chapter at a time, laid out in pages like a printed book (two side by side
 * on wide screens). Tap or click the edges, swipe, scroll, or use the arrow keys to turn.
 * It reports the same positions as scroll mode, so switching keeps the reader's place.
 */
export function PageView({
  ref,
  chapters,
  target,
  highlight,
  finished,
  title,
  author,
  onPosition,
  onManualMove,
  chapterCount,
  openChapter,
  layoutKey,
}: PageViewProps) {
  const columns = useRef<HTMLDivElement | null>(null);
  const anchor = useRef<BlockPosition | null>(null);
  const pageRef = useRef(0);
  const metrics = useRef<Metrics>({ step: 1, count: 1 });
  const wheelLock = useRef(0);
  const laidOut = useRef("");
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [shownIndex, setShownIndex] = useState<number | null>(target?.chapter ?? chapters[0]?.index ?? null);
  const [landing, setLanding] = useState<Landing | null>(target ? { at: "block", block: target.block } : null);
  const [applied, setApplied] = useState<number | null>(target?.key ?? null);
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(1);

  // A new place to open at (a chapter picked from the contents) replaces what is shown.
  if (target && applied !== target.key && chapters.some((c) => c.index === target.chapter)) {
    setApplied(target.key);
    setShownIndex(target.chapter);
    setLanding({ at: "block", block: target.block });
  }

  const chapter = chapters.find((c) => c.index === shownIndex) ?? null;
  const isLastChapter = chapter !== null && chapter.index === chapterCount - 1;

  const showPage = useCallback(
    (next: number) => {
      const el = columns.current;
      if (!el) return;
      const { step, count: total } = metrics.current;
      const p = Math.min(Math.max(0, next), total - 1);
      el.scrollLeft = p * step;
      pageRef.current = p;
      setPage(p);
      setCount(total);
      // Keep the reader's exact place while it is still on this page; otherwise use the page's first block.
      const kept = anchor.current && document.getElementById(`b-${anchor.current.chapter}-${anchor.current.block}`);
      const position = kept && pageOf(kept, el, step) === p ? anchor.current : blockAtPage(el, p, step);
      if (position) {
        anchor.current = position;
        onPosition(position);
      }
    },
    [onPosition],
  );

  const showChapter = useCallback(
    (index: number, land: Landing) => {
      if (index < 0 || index >= chapterCount) return;
      setShownIndex(index);
      setLanding(land);
      if (!chapters.some((c) => c.index === index)) void openChapter(index);
    },
    [chapterCount, chapters, openChapter],
  );

  /** Lays out the chapter and lands on the right page, again whenever size or settings change. */
  useEffect(() => {
    const el = columns.current;
    if (!el || !chapter) return;
    let cancelled = false;
    const layout = () => {
      if (cancelled) return;
      const before = metrics.current;
      metrics.current = measure(el);
      const { step, count: total } = metrics.current;
      const key = `${chapter.index}|${layoutKey}`;
      const reflowed = before.step !== step || before.count !== total || laidOut.current !== key;
      laidOut.current = key;
      let next = pageRef.current;
      if (landing?.at === "start") next = 0;
      else if (landing?.at === "end") next = total - 1;
      else if (landing || reflowed) {
        // Text moved between pages (or a place was asked for): find the page the place is on now.
        const block = landing?.at === "block" ? landing.block : anchor.current?.block;
        if (landing?.at === "block") anchor.current = { chapter: chapter.index, block: landing.block };
        const node = block === undefined ? null : document.getElementById(`b-${chapter.index}-${block}`);
        next = node ? pageOf(node, el, step) : 0;
      }
      showPage(next);
      if (landing) setLanding(null);
    };
    void document.fonts.ready.then(layout);
    const resize = new ResizeObserver(layout);
    resize.observe(el);
    return () => {
      cancelled = true;
      resize.disconnect();
    };
  }, [chapter, landing, layoutKey, showPage]);

  const turn = useCallback(
    (delta: 1 | -1) => {
      const next = pageRef.current + delta;
      if (next >= 0 && next < metrics.current.count) showPage(next);
      else if (chapter) showChapter(chapter.index + delta, { at: delta > 0 ? "start" : "end" });
    },
    [chapter, showChapter, showPage],
  );

  const turnByHand = useCallback(
    (delta: 1 | -1) => {
      onManualMove();
      turn(delta);
    },
    [onManualMove, turn],
  );

  useImperativeHandle(
    ref,
    () => ({
      topBlock: () => anchor.current,
      reveal: (position) => {
        if (position.chapter !== shownIndex) {
          showChapter(position.chapter, { at: "block", block: position.block });
          return;
        }
        const el = sentenceElement(position);
        const frame = columns.current;
        if (!el || !frame) return;
        const p = pageOf(el, frame, metrics.current.step);
        if (p !== pageRef.current) showPage(p);
      },
      showMore: () => turn(1),
    }),
    [shownIndex, showChapter, showPage, turn],
  );

  // Arrow keys, Page Up and Down, and the space bar turn pages; the wheel turns one page per burst.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const focused = e.target as HTMLElement | null;
      if (focused?.closest("select, input, textarea, dialog") || document.querySelector("dialog[open]")) return;
      // Space and Enter press a focused button; arrows still turn pages.
      if (e.key === " " && focused?.closest("button, a")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        turnByHand(1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        turnByHand(-1);
      }
    };
    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 20 || e.timeStamp - wheelLock.current < WHEEL_LOCK_MS) return;
      wheelLock.current = e.timeStamp;
      turnByHand(delta > 0 ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [turnByHand]);

  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a, button, select, input")) return;
    if (window.getSelection()?.toString()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    if (x > EDGE && x < 1 - EDGE) return; // The middle shows or hides the toolbar.
    e.stopPropagation();
    turnByHand(x <= EDGE ? -1 : 1);
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    const touch = e.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(touch.clientY - start.y)) turnByHand(dx < 0 ? 1 : -1);
  };

  const atStart = page === 0 && (chapter?.index ?? 0) === 0;
  const atEnd = page >= count - 1 && isLastChapter;

  return (
    <main
      className={styles.frame}
      onClick={onClick}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = t ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchEnd={onTouchEnd}
    >
      <div ref={columns} className={styles.columns}>
        {chapter ? (
          <>
            <ChapterBlocks chapter={chapter} highlight={highlight} />
            {finished && isLastChapter ? <BookEnd title={title} author={author} /> : null}
          </>
        ) : (
          <p className={styles.status} role="status">
            Loading the chapter…
          </p>
        )}
      </div>
      <nav className={styles.footer} aria-label="Pages">
        <button type="button" onClick={() => turnByHand(-1)} disabled={atStart} aria-label="Previous page">
          <ChevronLeft aria-hidden="true" size={20} />
        </button>
        <span>{chapter ? `Page ${page + 1} of ${count}` : ""}</span>
        <button type="button" onClick={() => turnByHand(1)} disabled={atEnd} aria-label="Next page">
          <ChevronRight aria-hidden="true" size={20} />
        </button>
      </nav>
    </main>
  );
}

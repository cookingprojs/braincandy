"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, GalleryVertical } from "@/components/brand/icons";
import { CandyIcon } from "@/components/brand/CandyIcon";
import type { ReaderLayout } from "@/lib/reading/settings";
import styles from "./ModeWheel.module.css";

const MODES: Array<{ id: ReaderLayout; label: string; icon: (size: number) => React.ReactNode }> = [
  { id: "scroll", label: "Scroll", icon: (s) => <GalleryVertical aria-hidden="true" size={s} /> },
  { id: "page", label: "Pages", icon: (s) => <BookOpen aria-hidden="true" size={s} /> },
  { id: "perform", label: "Candy", icon: (s) => <CandyIcon size={s + 2} /> },
];
const SWIPE_PX = 14;

/**
 * The reading-mode switch, like switching accounts on a profile picture: the circle shows the
 * mode you are in. Swipe down on it for the next mode and up for the one before (the icons
 * slide the same way), or tap it to choose from a short list. Arrow keys switch too.
 */
export function ModeWheel({ layout, onChange }: { layout: ReaderLayout; onChange: (layout: ReaderLayout) => void }) {
  const index = Math.max(
    0,
    MODES.findIndex((m) => m.id === layout),
  );
  const [slide, setSlide] = useState<{ from: number; dir: 1 | -1; id: number } | null>(null);
  const [open, setOpen] = useState(false);
  const start = useRef<{ y: number; id: number } | null>(null);
  const root = useRef<HTMLDivElement | null>(null);

  const go = (by: 1 | -1) => {
    setSlide((s) => ({ from: index, dir: by, id: (s?.id ?? 0) + 1 }));
    onChange(MODES[(index + by + 3) % 3]!.id);
  };

  // The list closes on a tap anywhere else, or Escape.
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const current = MODES[index]!;
  return (
    <div className={styles.root} ref={root}>
      <button
        type="button"
        className={styles.switch}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Reading mode: ${current.label}. Swipe up or down to switch, or tap to choose`}
        title={`Reading mode: ${current.label}`}
        onPointerDown={(e) => {
          // Keep the finger even when it slides off the button, so both directions work.
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = { y: e.clientY, id: e.pointerId };
        }}
        onPointerUp={(e) => {
          const from = start.current;
          start.current = null;
          if (!from) return;
          const dy = e.clientY - from.y;
          if (dy > SWIPE_PX) go(1);
          else if (dy < -SWIPE_PX) go(-1);
          else setOpen((o) => !o);
        }}
        onPointerCancel={() => (start.current = null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            go(1);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            go(-1);
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
      >
        <span className={styles.face} aria-hidden="true">
          {slide && slide.from !== index ? (
            <span key={`out-${slide.id}`} className={`${styles.icon} ${slide.dir > 0 ? styles.outDown : styles.outUp}`}>
              {MODES[slide.from]!.icon(20)}
            </span>
          ) : null}
          <span
            key={`in-${slide?.id ?? 0}`}
            className={`${styles.icon} ${slide ? (slide.dir > 0 ? styles.inDown : styles.inUp) : ""}`}
          >
            {current.icon(20)}
          </span>
        </span>
        <span className={styles.dots} aria-hidden="true">
          {MODES.map((m, i) => (
            <span key={m.id} className={i === index ? styles.dotOn : styles.dot} />
          ))}
        </span>
      </button>
      {open ? (
        <div className={styles.menu} role="menu" aria-label="Reading mode">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="menuitemradio"
              aria-checked={m.id === layout}
              className={`${styles.item} ${m.id === layout ? styles.itemOn : ""}`}
              onClick={() => {
                setOpen(false);
                if (m.id !== layout) onChange(m.id);
              }}
            >
              {m.icon(18)}
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

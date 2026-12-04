"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import styles from "./Landing.module.css";

type Kind = "spider" | "bat" | "ghost" | "cat";

/** Where each creature lives in the dark, as a share of the page's width and height. */
const CREW: { kind: Kind; x: number; y: number }[] = [
  { kind: "spider", x: 0.08, y: 0.02 },
  { kind: "bat", x: 0.8, y: 0.06 },
  { kind: "ghost", x: 0.16, y: 0.2 },
  { kind: "spider", x: 0.88, y: 0.24 },
  { kind: "cat", x: 0.04, y: 0.36 },
  { kind: "bat", x: 0.62, y: 0.42 },
  { kind: "spider", x: 0.3, y: 0.5 },
  { kind: "ghost", x: 0.9, y: 0.58 },
  { kind: "bat", x: 0.12, y: 0.68 },
  { kind: "spider", x: 0.7, y: 0.76 },
  { kind: "ghost", x: 0.4, y: 0.86 },
  { kind: "cat", x: 0.86, y: 0.92 },
];

function Drawing({ kind }: { kind: Kind }) {
  switch (kind) {
    case "spider":
      return (
        <svg viewBox="0 0 40 40">
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M14 18 4 10M14 21 2 21M14 24 4 32M26 18l10-8M26 21h12M26 24l10 8" />
          </g>
          <ellipse cx="20" cy="21" rx="8" ry="9" fill="currentColor" />
          <circle cx="17" cy="19" r="1.8" fill="#fff" />
          <circle cx="23" cy="19" r="1.8" fill="#fff" />
        </svg>
      );
    case "bat":
      return (
        <svg viewBox="0 0 60 30">
          <path
            className={styles.wings}
            d="M30 12c-4-6-12-8-22-4 6 2 8 6 6 10 4-3 8-3 10 0 2-3 4-5 6-6 2 1 4 3 6 6 2-3 6-3 10 0-2-4 0-8 6-10-10-4-18-2-22 4z"
            fill="currentColor"
          />
          <circle cx="27" cy="13" r="1.5" fill="#ffd27a" />
          <circle cx="33" cy="13" r="1.5" fill="#ffd27a" />
        </svg>
      );
    case "ghost":
      return (
        <svg viewBox="0 0 48 56">
          <path d="M24 4C13 4 7 13 7 24v26l6-5 5 5 6-5 6 5 5-5 6 5V24C41 13 35 4 24 4z" fill="#f4f0ff" opacity="0.9" />
          <circle cx="18" cy="24" r="3" fill="#2b1650" />
          <circle cx="30" cy="24" r="3" fill="#2b1650" />
          <ellipse cx="24" cy="33" rx="3" ry="4" fill="#2b1650" />
        </svg>
      );
    case "cat":
      return (
        <svg viewBox="0 0 56 48">
          <path d="M44 40c8-2 10-10 6-18" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M10 44c0-12 6-20 16-20s16 8 16 20z" fill="currentColor" />
          <path d="M14 26l-2-12 8 6h12l8-6-2 12c0 6-6 10-12 10s-12-4-12-10z" fill="currentColor" />
          <ellipse cx="21" cy="25" rx="2" ry="3" fill="#ffd27a" />
          <ellipse cx="31" cy="25" rx="2" ry="3" fill="#ffd27a" />
        </svg>
      );
  }
}

/**
 * The landing page's creatures. In the dark they crawl, flap and float up and down the page.
 * When the light comes on they look about in confusion, bump around, and then each hides
 * behind the nearest card, picture or heading, peeking out a little; when the light goes
 * off they come out again. Decoration only: hidden from screen readers.
 */
export function Creatures({ light, page }: { light: boolean; page: RefObject<HTMLElement | null> }) {
  const [hiding, setHiding] = useState<{ x: number; y: number }[] | null>(null);
  const [startled, setStartled] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!light) {
      timer.current = setTimeout(() => {
        setStartled(false);
        setHiding(null);
      }, 0);
      return;
    }
    // A moment of confusion, then a dash for cover.
    timer.current = setTimeout(() => {
      setStartled(true);
      timer.current = setTimeout(() => {
        const root = page.current;
        if (!root) return;
        const box = root.getBoundingClientRect();
        const spots = [...root.querySelectorAll<HTMLElement>("[data-hide]")].map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height * 0.35, w: r.width };
        });
        const used = new Map<number, number>();
        setHiding(
          CREW.map((c) => {
            const home = { x: c.x * box.width, y: c.y * box.height };
            let best = 0;
            let bestD = Infinity;
            spots.forEach((s, i) => {
              const d = Math.hypot(s.x - home.x, s.y - home.y) + (used.get(i) ?? 0) * 160;
              if (d < bestD) {
                bestD = d;
                best = i;
              }
            });
            used.set(best, (used.get(best) ?? 0) + 1);
            const s = spots[best] ?? { x: home.x, y: home.y, w: 0 };
            // Several behind one card spread out along it.
            const n = used.get(best)!;
            const offset = ((n % 2 ? 1 : -1) * Math.ceil(n / 2) * Math.min(s.w, 400)) / 6;
            return { x: s.x + offset - home.x, y: s.y - home.y };
          }),
        );
        setStartled(false);
      }, 900);
    }, 120);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [light, page]);

  return (
    <div className={styles.crew} aria-hidden="true">
      {CREW.map((c, i) => (
        <span
          key={i}
          className={`${styles.creature} ${styles[c.kind]} ${startled ? styles.startled : ""} ${hiding ? styles.hidden : ""}`}
          style={
            {
              left: `${c.x * 100}%`,
              top: `${c.y * 100}%`,
              "--hide-x": `${hiding?.[i]?.x ?? 0}px`,
              "--hide-y": `${hiding?.[i]?.y ?? 0}px`,
              "--delay": `${(i % 5) * 0.7}s`,
            } as React.CSSProperties
          }
        >
          {c.kind === "spider" ? <span className={styles.silk} /> : null}
          <span className={styles.body}>
            <Drawing kind={c.kind} />
          </span>
          <span className={styles.huh}>?</span>
        </span>
      ))}
    </div>
  );
}

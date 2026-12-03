"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import styles from "./KiroweenDecor.module.css";

/** Original line drawings in the cover style: a pumpkin with a small glowing face. */
function Pumpkin({ className }: { className?: string }) {
  const [wiggling, setWiggling] = useState(false);
  return (
    <svg
      className={`${className ?? ""} ${styles.tappable} ${wiggling ? styles.wiggle : ""}`}
      viewBox="0 0 64 56"
      aria-hidden="true"
      onClick={() => setWiggling(true)}
      onAnimationEnd={() => setWiggling(false)}
    >
      <path className={styles.stem} d="M32 12c0-5 2-8 6-10" />
      <path
        className={styles.pumpkin}
        d="M32 12c-6-3-14-2-19 4-5 7-5 20 0 28 5 7 13 9 19 7 6 2 14 0 19-7 5-8 5-21 0-28-5-6-13-7-19-4z"
      />
      <path className={styles.rib} d="M32 13c-5 6-5 30 0 38M32 13c5 6 5 30 0 38" />
      <path className={styles.face} d="M22 28l4-4 4 4zM34 28l4-4 4 4zM24 37c4 4 12 4 16 0l-3 1-2-2-3 2-3-2-2 2z" />
    </svg>
  );
}

function Bat({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 20" aria-hidden="true">
      <path
        className={styles.bat}
        d="M24 8c1-2 3-2 4 0 4-4 10-6 16-4-4 1-6 4-6 8-3-2-6-2-8 1-2-2-4-2-6 0-2-3-5-3-8-1 0-4-2-7-6-8 6-2 12 0 16 4 1-2 3-2 4 0z"
      />
    </svg>
  );
}

function CandyCorn({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 24" aria-hidden="true">
      <path className={styles.cornTip} d="M10 2c3 0 8 14 8 19-5 2-11 2-16 0 0-5 5-19 8-19z" />
      <path className={styles.cornMiddle} d="M5 12c3 1 7 1 10 0l2 6c-5 2-9 2-14 0z" />
      <path className={styles.cornBase} d="M3 18c5 2 9 2 14 0l1 3c-5 2-11 2-16 0z" />
    </svg>
  );
}

function Cobweb({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true">
      <path
        className={styles.web}
        d="M0 0l80 40M0 0l60 60M0 0l40 80M0 0l12 80M0 0l80 12M0 22c8 2 14-2 22-1M0 44c14 2 26-6 38-4M0 66c20 2 38-10 54-8M22 0c2 8-2 14-1 22M44 0c2 14-6 26-4 38M66 0c2 20-10 38-8 54"
      />
    </svg>
  );
}

/**
 * Small festive details for the Kiroween theme, kept to the edges of the screen so they
 * never cover text. Hidden in the reader, which stays quiet. Motion stops when the reader
 * asks for reduced motion.
 */
export function KiroweenDecor() {
  const pathname = usePathname();
  // Never over a book: catalog books (/read) or the reader's own (/mine).
  if (pathname.startsWith("/read") || pathname.startsWith("/mine")) return null;
  return (
    <div className={styles.decor} aria-hidden="true">
      <Cobweb className={styles.cobweb} />
      <Bat className={`${styles.batShape} ${styles.batOne}`} />
      <Bat className={`${styles.batShape} ${styles.batTwo}`} />
      <Pumpkin className={`${styles.pumpkinShape} ${styles.pumpkinLeft}`} />
      <Pumpkin className={`${styles.pumpkinShape} ${styles.pumpkinRight}`} />
      <CandyCorn className={`${styles.candy} ${styles.candyOne}`} />
      <CandyCorn className={`${styles.candy} ${styles.candyTwo}`} />
    </div>
  );
}

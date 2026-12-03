"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { LANGUAGES, translate } from "@/lib/translate/translator";
import styles from "./Translation.module.css";

/** Whether translation is on, and into which language, for every paragraph on screen. */
export const TranslationContext = createContext<{ on: boolean; target: string }>({ on: false, target: "es" });

/** Paragraphs this far below the screen are translated ahead, so they are ready on arrival. */
const AHEAD_PX = 1200;

/**
 * The translation of one paragraph, shown under the original and marked as a translation.
 * It is translated only when the paragraph comes near the screen, so long books cost nothing
 * extra, and the paragraphs nearest to what the reader sees go first.
 */
export function TranslatedText({ text }: { text: string }) {
  const { on, target } = useContext(TranslationContext);
  const [result, setResult] = useState<{ key: string; text: string | null } | null>(null);
  const key = `${target}:${text}`;
  const box = useRef<HTMLParagraphElement | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!on || !el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: `${AHEAD_PX}px 0px ${AHEAD_PX}px 0px` },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [on, key]);

  // Without IntersectionObserver (very old browsers), every paragraph counts as near.
  const ready = near || typeof IntersectionObserver === "undefined";
  useEffect(() => {
    if (!on || !ready || !text.trim()) return;
    let live = true;
    // How far this paragraph is from the middle of the screen: nearer goes first.
    const distance = () => {
      const r = box.current?.getBoundingClientRect();
      return r ? Math.abs(r.top + r.height / 2 - window.innerHeight / 2) : Infinity;
    };
    void translate(text, target, distance).then((t) => live && setResult({ key, text: t }));
    return () => {
      live = false;
    };
  }, [on, ready, text, target, key]);

  if (!on) return null;
  const language = LANGUAGES.find((l) => l.code === target)?.name ?? target;
  const current = result?.key === key ? result.text : undefined;
  return (
    <p ref={box} className={styles.translation} lang={target}>
      <span className={styles.label}>{language}</span>{" "}
      {current === undefined ? (
        <span className={styles.pending}>…</span>
      ) : (
        (current ?? "Translation is unavailable for this paragraph.")
      )}
    </p>
  );
}

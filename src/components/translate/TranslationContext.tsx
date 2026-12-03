"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { LANGUAGES, translate } from "@/lib/translate/translator";
import styles from "./Translation.module.css";

/** Whether translation is on, and into which language, for every paragraph on screen. */
export const TranslationContext = createContext<{ on: boolean; target: string }>({ on: false, target: "es" });

/**
 * The translation of one paragraph, shown under the original and marked as a translation.
 * It is translated only once the paragraph is shown, so long books cost nothing extra.
 */
export function TranslatedText({ text }: { text: string }) {
  const { on, target } = useContext(TranslationContext);
  const [result, setResult] = useState<{ key: string; text: string | null } | null>(null);
  const key = `${target}:${text}`;

  useEffect(() => {
    if (!on || !text.trim()) return;
    let live = true;
    void translate(text, target).then((t) => live && setResult({ key, text: t }));
    return () => {
      live = false;
    };
  }, [on, text, target, key]);

  if (!on) return null;
  const language = LANGUAGES.find((l) => l.code === target)?.name ?? target;
  const current = result?.key === key ? result.text : undefined;
  return (
    <p className={styles.translation} lang={target}>
      <span className={styles.label}>{language}</span>{" "}
      {current === undefined ? (
        <span className={styles.pending}>…</span>
      ) : (
        (current ?? "Translation is unavailable for this paragraph.")
      )}
    </p>
  );
}

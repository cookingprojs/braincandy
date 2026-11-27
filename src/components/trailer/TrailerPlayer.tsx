"use client";

import { Pause, Play, RotateCcw, Repeat } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookCover, coverTitle } from "@/components/covers/BookCover";
import { SceneBackdrop } from "@/components/stage/SceneBackdrop";
import { StickFigures } from "@/components/stage/StickFigures";
import { setAutoplay, useAutoplay } from "@/lib/discover/autoplay";
import type { ThemeLook } from "@/lib/themes/themes";
import { TRAILER_STYLES } from "@/lib/trailers/style";
import { useTrailer } from "./useTrailer";
import styles from "./TrailerPlayer.module.css";

interface TrailerPlayerProps {
  book: { id: string; title: string; author: string };
  look: ThemeLook;
  /**
   * True while the trailer is on screen. It plays only then. Parents give the player a new
   * key when it comes on screen, so each viewing starts from the beginning.
   */
  active: boolean;
  variant: "card" | "hero";
  /** Called when the trailer finishes, so the feed or hero can move on. */
  onEnded?: () => void;
}

const INTRO_SECONDS = 2.4;
const TITLE_SECONDS = 3.6;
const TICK_MS = 100;
const FALLBACK_SECONDS = 8;

/**
 * Plays a book's trailer, built from the book itself: its opening scene, its most
 * atmospheric opening lines, the stick-figure theatre, and a title card. It plays muted
 * (there is no sound) and only while on screen. Until the trailer is ready, the cover shows.
 */
export function TrailerPlayer({ book, look, active, variant, onEnded }: TrailerPlayerProps) {
  const { trailer, failed } = useTrailer(book.id, active);
  const autoplay = useAutoplay();
  const [elapsed, setElapsed] = useState(0);
  const [pausedByReader, setPausedByReader] = useState(false);
  const ended = useRef(false);

  const style = trailer ? TRAILER_STYLES[trailer.style] : null;
  const lineSeconds = style?.lineSeconds ?? 3;
  const lines = trailer?.lines ?? [];
  const total = INTRO_SECONDS + lines.length * lineSeconds + TITLE_SECONDS;
  const playing = Boolean(trailer) && active && !pausedByReader && elapsed < total;

  // The clock only runs while the trailer is visible and not paused.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setElapsed((t) => Math.min(total, t + TICK_MS / 1000)), TICK_MS);
    return () => clearInterval(timer);
  }, [playing, total]);

  useEffect(() => {
    if (!trailer || elapsed < total || ended.current) return;
    ended.current = true;
    if (autoplay) onEnded?.();
  }, [elapsed, total, trailer, autoplay, onEnded]);

  // Without a trailer, the cover shows for a moment before autoplay moves on.
  useEffect(() => {
    if (!failed || !active || !autoplay) return;
    const timer = setTimeout(() => onEnded?.(), FALLBACK_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [failed, active, autoplay, onEnded]);

  const phase = useMemo(() => {
    if (elapsed < INTRO_SECONDS) return { kind: "intro" as const };
    const lineIndex = Math.floor((elapsed - INTRO_SECONDS) / lineSeconds);
    if (lineIndex < lines.length) return { kind: "line" as const, index: lineIndex };
    return { kind: "title" as const };
  }, [elapsed, lineSeconds, lines.length]);

  const theme = look === "kiroween" ? "kiroween" : "standard";
  const ink = look === "kiroween" ? "#f3ecfb" : "#eee8dc";
  const title = coverTitle(book.title);

  if (!trailer || !style) {
    return (
      <div className={`${styles.player} ${styles[variant]} ${styles.waiting}`}>
        <BookCover bookId={book.id} title={book.title} author={book.author} theme={theme} />
      </div>
    );
  }

  const finished = elapsed >= total;
  const restart = () => {
    ended.current = false;
    setElapsed(0);
    setPausedByReader(false);
  };

  return (
    <section
      className={`${styles.player} ${styles[variant]} ${styles[style.textMotion] ?? ""}`}
      style={{ "--trailer-accent": style.accent, "--trailer-glow": style.glow } as React.CSSProperties}
      aria-label={`Trailer for ${title}`}
    >
      <SceneBackdrop
        atmosphere={trailer.atmosphere}
        accent={style.accent}
        camera={style.cameraMotion}
        playing={playing}
      />

      {trailer.performance ? (
        <div className={styles.theatre}>
          <StickFigures performance={trailer.performance} playing={playing} ink={ink} accentColor={style.accent} />
        </div>
      ) : null}

      <div className={styles.text} aria-hidden="true">
        {phase.kind === "line" ? (
          <p key={phase.index} className={styles.line} style={{ animationDuration: `${lineSeconds}s` }}>
            {lines[phase.index]?.text}
          </p>
        ) : null}
        {phase.kind === "title" ? (
          <div key="title" className={styles.titleCard}>
            <span className={styles.titleText}>{title}</span>
            <span className={styles.byline}>{book.author}</span>
          </div>
        ) : null}
      </div>

      {/* The lines, for screen readers, without the animation. */}
      <ul className="visually-hidden">
        {lines.map((line) => (
          <li key={line.text}>{line.text}</li>
        ))}
      </ul>

      <div className={styles.controls}>
        {finished ? (
          <button type="button" className={styles.control} onClick={restart} aria-label="Replay trailer">
            <RotateCcw aria-hidden="true" size={16} />
          </button>
        ) : (
          <button
            type="button"
            className={styles.control}
            onClick={() => setPausedByReader((p) => !p)}
            aria-label={pausedByReader ? "Play trailer" : "Pause trailer"}
          >
            {pausedByReader ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
          </button>
        )}
        <button
          type="button"
          className={`${styles.control} ${autoplay ? styles.on : ""}`}
          onClick={() => setAutoplay(!autoplay)}
          aria-pressed={autoplay}
          aria-label="Autoplay next trailer"
          title={autoplay ? "Autoplay is on" : "Autoplay is off"}
        >
          <Repeat aria-hidden="true" size={16} />
        </button>
        <div className={styles.progress} aria-hidden="true">
          <div className={styles.progressBar} style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}

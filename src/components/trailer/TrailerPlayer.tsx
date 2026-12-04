"use client";

import { isIndoors } from "@/lib/scene/mapping";
import { coverThemeFor } from "@/lib/covers/palette";
import { Mic, MicOff, Repeat, Volume2, VolumeX } from "@/components/brand/icons";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { hasRecordedVoice } from "@/components/covers/media-store";
import { BookCover, coverTitle } from "@/components/covers/BookCover";
import { spokenTitleLine } from "@/lib/covers/title";
import { PopularMark } from "@/components/covers/PopularMark";
import { SceneBackdrop } from "@/components/stage/SceneBackdrop";
import { StickFigures } from "@/components/stage/StickFigures";
import { setAutoplay, useAutoplay } from "@/lib/discover/autoplay";
import type { ThemeLook } from "@/lib/themes/themes";
import { hashString } from "@/lib/scene/seed";
import { beatSeconds } from "@/lib/trailers/beats";
import { TRAILER_STYLES } from "@/lib/trailers/style";
import {
  playTrailerSound,
  prepareTrailerLines,
  setTrailerSound,
  setTrailerVoice,
  speakTrailerLine,
  stopTrailerSound,
  trailerMounted,
  useTrailerSoundOn,
  useTrailerNaturalVoice,
  voiceLine,
  useTrailerVoiceOn,
  VOICE_PACE,
} from "./trailerSound";
import { useSpeechSupported } from "@/lib/audio/speech";
import { useTrailer } from "./useTrailer";
import styles from "./TrailerPlayer.module.css";

interface TrailerPlayerProps {
  book: { id: string; title: string; author: string; popular?: boolean; kids?: boolean };
  look: ThemeLook;
  /**
   * True while the trailer is on screen. It plays only then. Parents give the player a new
   * key when it comes on screen, so each viewing starts from the beginning.
   */
  active: boolean;
  variant: "card" | "hero" | "shelf";
  /** Called when the trailer finishes, so the feed or hero can move on. */
  onEnded?: () => void;
  /** A kids' shelf: the cover shown while the trailer loads is the picture-book one. */
  kids?: boolean;
}

const INTRO_SECONDS = 2.4;
const noSubscribe = () => () => {};
const TITLE_SECONDS = 3.6;
/** With the voice-over on, the narrator speaks first and the line appears this much later. */
const VOICE_LEAD_SECONDS = 0.8;
const READERS_SAY_SECONDS = 5;
const TICK_MS = 100;
const FALLBACK_SECONDS = 8;

type Phase = { kind: "intro" } | { kind: "beat"; index: number } | { kind: "title" } | { kind: "readers" };

/**
 * Plays a book's trailer, built from the book itself: its opening scene, the stick-figure
 * theatre, the book's own lines in the order of the trailer guide (hook, world, who we
 * follow, complication, tension, an open question), then the title and author with a Popular
 * mark, then what readers say. It plays with music and scene sound, and a voice-over of its
 * lines; each has its own switch (speaker and narrator). It plays only while on screen, and
 * only the trailer being watched is heard. Until the trailer is ready, the cover shows.
 */
export function TrailerPlayer({ book, look, active, variant, onEnded, kids: kidsShelf = false }: TrailerPlayerProps) {
  // A children's book plays in bright picture-book colours, like its cover.
  const kids = kidsShelf || book.kids === true;
  const { trailer, failed } = useTrailer(book.id, active);
  const autoplay = useAutoplay();
  const [elapsed, setElapsed] = useState(0);
  const [pausedByReader, setPausedByReader] = useState(false);
  const ended = useRef(false);
  /** True while the voice-over is reading the current line. */
  const voiceBusy = useRef(false);
  // This player's own id: the same book can play in the hero and in a shelf.
  const player = useId();
  const soundOn = useTrailerSoundOn();
  const narratorOn = useTrailerVoiceOn();
  // With the voice-over on, lines stay longer so the voice can finish them.
  const canSpeak = useSpeechSupported();
  // Every line is read by a natural voice when one is on this device; otherwise only the title.
  const natural = useTrailerNaturalVoice();
  // A trailer with every line recorded uses only that voice, start to end, on any device.
  const recordedVoice = useSyncExternalStore(
    noSubscribe,
    () => hasRecordedVoice(book.id),
    () => false,
  );
  const voice = narratorOn && ((canSpeak && natural) || recordedVoice);
  const pace = voice ? VOICE_PACE : 1;

  const style = trailer ? TRAILER_STYLES[trailer.style] : null;
  const beats = useMemo(() => trailer?.beats ?? [], [trailer]);
  const readers = trailer?.buzz?.readersSay ?? null;
  // The trailer's running order: when each part starts and how long it stays.
  const schedule = useMemo(() => {
    const parts: Array<{ phase: Phase; start: number; seconds: number }> = [];
    let at = INTRO_SECONDS;
    beats.forEach((beat, index) => {
      parts.push({ phase: { kind: "beat", index }, start: at, seconds: beatSeconds(beat) * pace });
      at += beatSeconds(beat) * pace;
    });
    parts.push({ phase: { kind: "title" }, start: at, seconds: TITLE_SECONDS });
    at += TITLE_SECONDS;
    if (readers) {
      parts.push({ phase: { kind: "readers" }, start: at, seconds: READERS_SAY_SECONDS });
      at += READERS_SAY_SECONDS;
    }
    return { parts, total: at };
  }, [beats, readers, pace]);
  const total = schedule.total;
  const playing = Boolean(trailer) && active && !pausedByReader && elapsed < total;

  // The clock only runs while the trailer is visible and not paused.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setElapsed((t) => {
          const next = Math.min(total, t + TICK_MS / 1000);
          // While the voice is still reading a line, the line stays: the trailer waits for it.
          if (voiceBusy.current) {
            const part = schedule.parts.findLast((p) => t >= p.start);
            if (part && next >= part.start + part.seconds) return t;
          }
          return next;
        }),
      TICK_MS,
    );
    return () => clearInterval(timer);
  }, [playing, total, schedule]);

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

  const current = useMemo(() => {
    const part = schedule.parts.findLast((p) => elapsed >= p.start);
    return part ?? { phase: { kind: "intro" } as Phase, start: 0, seconds: INTRO_SECONDS };
  }, [elapsed, schedule]);
  const phase = current.phase;
  const popular = trailer?.buzz?.popular ?? null;

  // Sound follows the trailer that is playing.
  const atmosphere = trailer?.atmosphere ?? null;
  const styleId = trailer?.style ?? null;
  useEffect(() => {
    if (!playing || !atmosphere || !styleId) {
      stopTrailerSound(player);
      return;
    }
    // Music and scene sound follow the speaker switch; the narrator has its own.
    playTrailerSound(player, { atmosphere, style: styleId, kids, bookId: book.id });
  }, [soundOn, playing, atmosphere, styleId, player, kids, book.id]);
  useEffect(() => () => stopTrailerSound(player), [player]);

  // The voice-over reads each line as it appears, then the title and author, then readers.
  const lineText =
    phase.kind === "beat"
      ? (beats[phase.index]?.text ?? "")
      : phase.kind === "title"
        ? spokenTitleLine(book.title, book.author)
        : phase.kind === "readers" && readers
          ? `Readers say: ${readers.text}`
          : "";
  const lineKey = phase.kind === "beat" ? `beat-${phase.index}` : phase.kind;
  useEffect(() => {
    const isTitle = phase.kind === "title";
    const spoken = voice || (narratorOn && canSpeak && isTitle);
    if (!playing || !spoken || !lineText || !styleId) return;
    // One voice per trailer: the recorded one reads its lines and title (readers' words stay
    // on screen); otherwise the voice on the device reads everything it reads.
    const index = phase.kind === "beat" ? phase.index : isTitle ? beats.length : -1;
    if (recordedVoice && index < 0) return;
    const line = recordedVoice ? { bookId: book.id, index, fallback: false } : undefined;
    // The narrator speaks first, as a hook, and the line follows; the line waits for the voice.
    voiceBusy.current = speakTrailerLine(
      player,
      lineText,
      styleId,
      () => {
        voiceBusy.current = false;
      },
      line,
    );
    // lineKey marks a new line even when two lines read the same.
  }, [
    playing,
    voice,
    narratorOn,
    canSpeak,
    recordedVoice,
    phase,
    beats.length,
    book.id,
    lineText,
    lineKey,
    player,
    styleId,
  ]);
  // A recorded trailer loads all its lines as soon as it is on screen (they are small).
  useEffect(() => {
    if (!active || !narratorOn || !recordedVoice || !beats.length) return;
    for (let i = 0; i <= beats.length; i++) void voiceLine(book.id, i);
  }, [active, narratorOn, recordedVoice, beats.length, book.id]);
  useEffect(() => trailerMounted(), []);
  // The trailer being watched has its next lines made ahead.
  const spokenLines = useMemo(
    () => [
      ...beats.map((b) => b.text),
      spokenTitleLine(book.title, book.author),
      ...(readers ? [`Readers say: ${readers.text}`] : []),
    ],
    [beats, book.title, book.author, readers],
  );
  useEffect(() => {
    // The voice on the device makes the line on screen and the next one ahead: the first two
    // during the opening seconds, so the first line is ready when it is due.
    if (!active || !voice || recordedVoice || !styleId || !beats.length) return;
    const at = phase.kind === "beat" ? phase.index : phase.kind === "intro" ? 0 : beats.length;
    prepareTrailerLines(spokenLines.slice(at, at + 2), styleId);
  }, [active, voice, recordedVoice, styleId, beats.length, spokenLines, phase]);

  // The shot on screen: the current line's scene, or the opening scene for the title and readers.
  const bookSeed = hashString(book.id);
  const beatIndex = phase.kind === "beat" ? phase.index : -1;
  const lineScene = beatIndex >= 0 ? trailer?.scenes?.[beatIndex] : undefined;
  const shot = {
    atmosphere: lineScene?.atmosphere ?? trailer?.atmosphere ?? "night",
    performance: lineScene ? lineScene.performance : (trailer?.performance ?? null),
    place: bookSeed + Math.max(0, Math.floor(beatIndex / 2)),
    key: beatIndex,
  };

  const theme = coverThemeFor(look);
  const ink = look === "everyday" ? "#eee8dc" : "#f3ecfb";
  const title = coverTitle(book.title);

  if (!trailer || !style) {
    return (
      <div className={`${styles.player} ${styles[variant]} ${styles.waiting}`}>
        <BookCover
          bookId={book.id}
          title={book.title}
          author={book.author}
          theme={theme}
          popular={book.popular}
          kids={kids}
        />
      </div>
    );
  }

  const finished = elapsed >= total;
  const lead = voice ? VOICE_LEAD_SECONDS : 0;
  const restart = () => {
    ended.current = false;
    setElapsed(0);
    setPausedByReader(false);
  };

  return (
    <section
      className={`${styles.player} ${styles[variant]} ${styles[style.textMotion] ?? ""} ${playing ? "" : styles.paused} ${voice ? styles.voiced : ""}`}
      style={
        {
          "--trailer-accent": style.accent,
          "--trailer-glow": style.glow,
          "--voice-lead": `${lead}s`,
        } as React.CSSProperties
      }
      aria-label={`Trailer for ${title}`}
    >
      {/* Popular books say so for the whole trailer; the figure comes with the title card. */}
      {popular ? <PopularMark size="large" /> : null}

      {/* Each line has its own scene: the picture changes every two lines, the acting every line. */}
      <div key={`${shot.atmosphere}-${shot.place}`} className={styles.cut}>
        <SceneBackdrop
          atmosphere={shot.atmosphere}
          accent={style.accent}
          camera={style.cameraMotion}
          playing={playing}
          variant={shot.place}
          kids={kids}
        />
      </div>

      {shot.performance ? (
        <div key={`cast-${shot.key}`} className={`${styles.theatre} ${styles.cut}`}>
          <StickFigures
            performance={shot.performance}
            playing={playing}
            ink={ink}
            accentColor={style.accent}
            outdoors={!isIndoors(shot.atmosphere)}
          />
        </div>
      ) : null}

      <div className={styles.text} aria-hidden="true">
        {phase.kind === "beat" ? (
          <p key={phase.index} className={styles.line} style={{ animationDuration: `${current.seconds - lead}s` }}>
            {beats[phase.index]?.text}
          </p>
        ) : null}
        {phase.kind === "title" ? (
          <div key="title" className={styles.titleCard}>
            <span className={styles.titleText}>{title}</span>
            <span className={styles.byline}>{book.author}</span>
            {popular ? (
              <span className={styles.popular}>
                <strong>Popular</strong> {popular}
              </span>
            ) : null}
          </div>
        ) : null}
        {phase.kind === "readers" && readers ? (
          <figure key="readers" className={styles.readers} style={{ animationDuration: `${current.seconds - lead}s` }}>
            <figcaption className={styles.readersLabel}>Readers say</figcaption>
            <blockquote className={styles.readersQuote}>{readers.text}</blockquote>
            <span className={styles.readersName}>{readers.name}</span>
          </figure>
        ) : null}
      </div>

      {/* The trailer, for screen readers, without the animation. */}
      <p className="visually-hidden">
        {[
          ...beats.map((b) => b.text),
          popular ? `Popular: ${popular}.` : "",
          readers ? `Readers say: ${readers.text}` : "",
        ].join(" ")}
      </p>

      {/*
        The whole trailer is one button, as on social apps: tap to pause or play, and tap a
        finished trailer to watch it again. No play button is drawn; a paused trailer dims.
      */}
      <button
        type="button"
        className={styles.surface}
        onClick={finished ? restart : () => setPausedByReader((p) => !p)}
        aria-label={finished ? "Replay trailer" : pausedByReader ? "Play trailer" : "Pause trailer"}
      />

      {/* Small controls in the corner: autoplay (only while paused or finished), narrator, sound. */}
      <div className={styles.controls}>
        {pausedByReader || finished ? (
          <button
            type="button"
            className={`${styles.control} ${autoplay ? styles.on : ""}`}
            onClick={() => setAutoplay(!autoplay)}
            aria-pressed={autoplay}
            aria-label="Autoplay"
            title={autoplay ? "Autoplay is on" : "Autoplay is off"}
          >
            <Repeat aria-hidden="true" size={15} />
          </button>
        ) : null}
        {canSpeak ? (
          <button
            type="button"
            className={`${styles.control} ${narratorOn ? styles.on : ""}`}
            onClick={() => setTrailerVoice(!narratorOn)}
            aria-pressed={narratorOn}
            aria-label={narratorOn ? "Mute narrator" : "Unmute narrator"}
            title={narratorOn ? "Mute narrator" : "Unmute narrator"}
          >
            {narratorOn ? <Mic aria-hidden="true" size={15} /> : <MicOff aria-hidden="true" size={15} />}
          </button>
        ) : null}
        <button
          type="button"
          className={`${styles.control} ${soundOn ? styles.on : ""}`}
          onClick={() => setTrailerSound(!soundOn)}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Turn music and sound off" : "Turn music and sound on"}
          title={soundOn ? "Turn music and sound off" : "Turn music and sound on"}
        >
          {soundOn ? <Volume2 aria-hidden="true" size={15} /> : <VolumeX aria-hidden="true" size={15} />}
        </button>
      </div>
    </section>
  );
}

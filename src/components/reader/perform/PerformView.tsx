"use client";

import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { bookPassages, passageIndexAt, passageStart, passageText } from "@/lib/perform/passages";
import { directShot, foleyFor } from "@/lib/perform/direction";
import type { FoleyId } from "@/lib/audio/textures";
import { curtainFrameWidth, planStage } from "@/lib/perform/plan";
import { readingTimeMs } from "@/lib/reading/pace";
import type { SentencePosition } from "@/lib/reading/position";
import { updateSettings, useReaderSettings } from "@/lib/reading/settings";
import { chapterScenes, sceneAt } from "@/lib/scene/chapter-scenes";
import type { AtmosphereId } from "@/lib/scene/mapping";
import { useReducedMotion } from "@/lib/ui/motion";
import { SceneBackdrop } from "@/components/stage/SceneBackdrop";
import { DirectedScene } from "@/components/stage/director/DirectedScene";
import { Atmosphere } from "@/components/stage/atmosphere/Atmosphere";
import { BookEnd } from "../BookEnd";
import { keyBelongsElsewhere } from "../input";
import type { ReaderViewHandle, ReaderViewProps } from "../readerView";
import { useTicker } from "../useTicker";
import { Curtains } from "./Curtains";
import { PassageText } from "./PassageText";
import { PerformBar } from "./PerformBar";
import styles from "./PerformView.module.css";

interface PerformViewProps extends ReaderViewProps {
  ref: Ref<ReaderViewHandle>;
  /** Whether the reader's controls are hidden (tap the stage to show them). */
  controlsHidden: boolean;
  /** The first chapter of the story, after any title page and contents. */
  storyStart: number;
  openChapter(index: number): Promise<boolean>;
  appendNext(): void;
  /** The sound of what the figures are doing in the current shot. */
  onFoley(foley: FoleyId | null): void;
}

type Phase = "curtains" | "title" | "passages";

const CURTAIN_MS = 2200;
const CURTAIN_REDUCED_MS = 700;
const TITLE_MS = 3500;
/** A passage never leaves sooner than this, however short it is. */
const MIN_PASSAGE_MS = 2500;
/** Load the next chapter when this few passages are left, so the show never waits. */
const LOOKAHEAD_PASSAGES = 4;
/** Room kept for the reader's toolbar and the performance controls. */
const RESERVE_TOP = 76;
const RESERVE_BOTTOM = 92;
/** Stage ink and the signature accent: light lines on the dark stage, one warm colour. */
const INK = "#f4efe4";
const ACCENT = "#ff8a4c";

/**
 * Perform mode: the screen is a stage. Curtains open on a title card, then the book appears
 * one passage at a time at the reader's pace while the scene engine sets the backdrop and
 * the figures act out the scene. Only the choice of what is on screen changes; the words
 * are the book's own. The place is shared with scroll and page mode.
 */
export function PerformView({
  ref,
  chapters,
  target,
  finished,
  title,
  author,
  onPosition,
  controlsHidden,
  storyStart,
  openChapter,
  appendNext,
  onFoley,
}: PerformViewProps) {
  const settings = useReaderSettings();
  const reducedMotion = useReducedMotion();
  const stage = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [phase, setPhase] = useState<Phase>("curtains");
  const [playing, setPlaying] = useState(true);
  const [place, setPlace] = useState<SentencePosition | null>(target ? { ...target, sentence: 0 } : null);
  const [applied, setApplied] = useState<number | null>(target?.key ?? null);
  /** A chapter loading for "previous passage", whose last passage to show once it arrives. */
  const [landLast, setLandLast] = useState<number | null>(null);

  const passages = useMemo(() => bookPassages(chapters), [chapters]);
  const scenes = useMemo(() => chapterScenes(chapters), [chapters]);

  // A new place to open at (contents, bookmark, or a switch from another mode).
  if (target && applied !== target.key && chapters.some((c) => c.index === target.chapter)) {
    setApplied(target.key);
    setPlace({ ...target, sentence: 0 });
  }
  // The previous chapter arrived: show its last passage.
  if (landLast !== null && chapters.some((c) => c.index === landLast)) {
    const last = passages.findLastIndex((p) => p.chapter === landLast);
    setLandLast(null);
    if (last >= 0) setPlace(passageStart(passages[last]!));
  }

  const found = place ? passageIndexAt(passages, place) : 0;
  const index = found === -1 ? passages.length - 1 : found;
  const passage = passages[index] ?? null;
  const chapter = passage ? (chapters.find((c) => c.index === passage.chapter) ?? null) : null;
  const atEnd = finished && index === passages.length - 1;
  const passageKey = passage ? `${passage.chapter}:${passage.parts[0]!.block}:${passage.parts[0]!.first}` : "none";

  // Report the place so it is saved and shared with the other modes.
  useEffect(() => {
    if (passage) onPosition({ chapter: passage.chapter, block: passage.parts[0]!.block });
  }, [passage, onPosition]);

  // Keep the next chapter loaded ahead of the show.
  useEffect(() => {
    if (passages.length - index <= LOOKAHEAD_PASSAGES && !finished) appendNext();
  }, [index, passages.length, finished, appendNext]);

  // The stage size drives the layout plan.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = useCallback(
    (to: number) => {
      const next = passages[to];
      if (next) setPlace(passageStart(next));
    },
    [passages],
  );

  const forward = useCallback(() => {
    if (phase !== "passages") return setPhase("passages");
    if (index + 1 < passages.length) goTo(index + 1);
    else if (finished) setPlaying(false);
    else appendNext();
  }, [phase, index, passages.length, finished, goTo, appendNext]);

  const back = useCallback(() => {
    if (index > 0) return goTo(index - 1);
    const previous = (passage?.chapter ?? 0) - 1;
    if (previous < 0) return;
    setLandLast(previous);
    void openChapter(previous);
  }, [index, passage, goTo, openChapter]);

  /** Skip intro: past the curtains, the title card, and any front matter, to the story. */
  const skipIntro = useCallback(() => {
    setPhase("passages");
    if ((passage?.chapter ?? 0) >= storyStart) return;
    if (chapters.some((c) => c.index === storyStart)) setPlace({ chapter: storyStart, block: 0, sentence: 0 });
    else void openChapter(storyStart).then((ok) => ok && setPlace({ chapter: storyStart, block: 0, sentence: 0 }));
  }, [passage, storyStart, chapters, openChapter]);

  // The opening: curtains part, the title card holds, then the first passage.
  useTicker(phase === "curtains", reducedMotion ? CURTAIN_REDUCED_MS : CURTAIN_MS, "curtains", () => setPhase("title"));
  useTicker(phase === "title" && playing, TITLE_MS + settings.passagePause * 1000, "title", () => setPhase("passages"));
  // Each passage stays for its reading time at the reader's pace, plus the pause.
  const holdMs = passage
    ? readingTimeMs(passage.words, settings.pace, MIN_PASSAGE_MS) + settings.passagePause * 1000
    : 0;
  useTicker(phase === "passages" && playing && passage !== null && !atEnd, holdMs, passageKey, forward);

  useImperativeHandle(
    ref,
    () => ({
      topBlock: () => (passage ? { chapter: passage.chapter, block: passage.parts[0]!.block } : null),
      reveal: (position) => setPlace(position),
      showMore: forward,
    }),
    [passage, forward],
  );

  // Space plays or pauses; arrow keys move between passages.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (keyBelongsElsewhere(e)) return;
      if (e.key === " ") setPlaying((p) => !p);
      else if (e.key === "ArrowRight") forward();
      else if (e.key === "ArrowLeft") back();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [forward, back]);

  // The scene sets the place; the passage itself decides what the figures do and feel.
  const lastPart = passage?.parts.at(-1);
  const frame = passage && lastPart ? sceneAt(scenes, { chapter: passage.chapter, block: lastPart.block }) : null;
  const shot = useMemo(
    () =>
      passage && chapter && passage.kind === "text" ? directShot(passageText(passage, chapter), frame, index) : null,
    [passage, chapter, frame, index],
  );
  // The passage's own setting when it names one, otherwise the scene's; an empty stage is night.
  const setting = shot?.atmosphere ?? frame?.outputs.atmosphere ?? "none";
  const atmosphere: AtmosphereId = setting !== "none" ? setting : "night";
  const directed = settings.performFigures ? shot : null;
  const foley = phase === "passages" && playing && directed ? foleyFor(directed) : null;
  useEffect(() => onFoley(foley), [foley, onFoley]);
  const performance = directed?.performance ?? null;
  // The cast changes sides when the action changes, so a new moment reads as a new scene.
  const side = ((performance?.action.length ?? 0) + (passage?.chapter ?? 0)) % 2 === 0 ? "right" : "left";
  const showing = phase === "passages" && passage !== null;
  const plan = planStage({
    width: size.width,
    height: size.height,
    reserveTop: RESERVE_TOP,
    reserveBottom: RESERVE_BOTTOM,
    reserveSide: curtainFrameWidth(size.width),
    hasFigures: showing && performance !== null && passage?.kind === "text",
    side,
    words: passage?.words ?? 0,
    tall: directed !== null && directed.blocking !== "floor" && directed.blocking !== "journey",
  });
  const box = (b: { x: number; y: number; width: number; height: number }) => ({
    left: b.x,
    top: b.y,
    width: b.width,
    height: b.height,
  });

  return (
    <main ref={stage} className={styles.stage} aria-label="Stage">
      {settings.performScenery ? (
        <>
          <div key={atmosphere} className={styles.scenery}>
            <SceneBackdrop
              atmosphere={atmosphere}
              accent={ACCENT}
              camera="drift"
              playing={playing && !reducedMotion}
              sky={false}
            />
          </div>
          {/* Outside the keyed scenery, so one scene's weather fades out as the next emerges. */}
          <div className={styles.living}>
            <Atmosphere atmosphere={atmosphere} playing={playing && phase !== "curtains"} />
          </div>
        </>
      ) : null}

      {phase === "title" ? (
        <div className={styles.titleCard} aria-live="polite">
          <h1 className={styles.titleText}>{title}</h1>
          <p className={styles.byline}>{author}</p>
        </div>
      ) : null}

      {showing && plan.figures && directed ? (
        <div
          key={`${directed.blocking}-${directed.performance.action}-${side}`}
          className={styles.cast}
          style={box(plan.figures)}
        >
          <DirectedScene
            shot={directed}
            width={plan.figures.width}
            height={plan.figures.height}
            playing={playing && !reducedMotion}
            ink={INK}
            accent={ACCENT}
          />
        </div>
      ) : null}

      {showing && chapter ? (
        // Screen readers hear each passage as it appears.
        <div className={styles.textArea} style={box(plan.text)} aria-live="polite">
          <div
            key={passageKey}
            className={`${styles.passage} ${passage.kind === "heading" ? styles.headingPassage : ""}`}
          >
            <PassageText passage={passage} chapter={chapter} />
            {atEnd ? <BookEnd title={title} author={author} /> : null}
          </div>
        </div>
      ) : null}

      <Curtains open={phase !== "curtains"} onSkip={() => setPhase("title")} />

      {phase !== "passages" || (passage?.chapter ?? storyStart) < storyStart ? (
        <button
          type="button"
          className={styles.skip}
          onClick={(e) => {
            e.stopPropagation();
            skipIntro();
          }}
        >
          Skip intro
        </button>
      ) : null}

      <PerformBar
        hidden={controlsHidden}
        playing={playing}
        pace={settings.pace}
        canGoBack={phase === "passages" && (index > 0 || (passage?.chapter ?? 0) > 0)}
        canGoForward={!atEnd}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onBack={back}
        onForward={forward}
        onPace={(pace) => updateSettings({ pace })}
      />
    </main>
  );
}

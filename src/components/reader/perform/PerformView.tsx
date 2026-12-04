"use client";

import { studioBookOf, useNarrator } from "@/lib/audio/studio";
import type { BookCharacter } from "@/lib/scene/character";
import { useCallback, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { TranslationContext } from "@/components/translate/TranslationContext";
import {
  bookPassages,
  passageIndexAt,
  passageSentences,
  passageStart,
  passageText,
  type Passage,
} from "@/lib/perform/passages";
import { feelText } from "@/lib/haptics";
import { speakSequence, unlockSpeech, useSpeechSupported } from "@/lib/audio/speech";
import { directShot, foleyFor } from "@/lib/perform/direction";
import type { FoleyId } from "@/lib/audio/textures";
import { curtainFrameWidth, passageCapacity, planStage } from "@/lib/perform/plan";
import { clampPace, PACE_STOPS, readingTimeMs } from "@/lib/reading/pace";
import type { SentencePosition } from "@/lib/reading/position";
import {
  AUDIOBOOK_NARRATOR,
  LIMITS,
  NO_NARRATOR,
  updateSettings,
  useReaderSettings,
  type CandyLeftControl,
  type CandyRightControl,
} from "@/lib/reading/settings";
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
import { hashString } from "@/lib/scene/seed";
import { Curtains } from "./Curtains";
import { CurtainCall } from "./CurtainCall";
import { CandyTutorial, tutorialSeen } from "./CandyTutorial";
import { useFullscreen } from "../useFullscreen";
import { PassageText } from "./PassageText";
import { LEFT_LABELS, RIGHT_LABELS, StageControls, type Adjusting } from "./StageControls";
import { useStageGestures, type StageSide } from "./useStageGestures";
import styles from "./PerformView.module.css";

interface PerformViewProps extends ReaderViewProps {
  ref: Ref<ReaderViewHandle>;
  /** Shows the reader's toolbar while paused and hides it while the show plays. */
  onChrome(show: boolean): void;
  /** The first chapter of the story, after any title page and contents. */
  storyStart: number;
  openChapter(index: number): Promise<boolean>;
  appendNext(): void;
  /** The sound of what the figures are doing in the current shot. */
  onFoley(foley: FoleyId | null): void;
  /** Called as the curtains part, for the opening sting. */
  onCurtainsOpen(): void;
  /** Scene sound and music on or off, offered with the stage's left controls. */
  sound?: { on: boolean; toggle(): void };
  /** A children's book: a bright stage, like its cover. */
  kids?: boolean;
  /** What kind of book this is, so the stage fits it. */
  character: BookCharacter;
}

type Phase = "curtains" | "title" | "passages";

const CURTAIN_MS = 2200;
const CURTAIN_REDUCED_MS = 700;
const TITLE_MS = 3500;
/** A passage never leaves sooner than this, however short it is. */
const MIN_PASSAGE_MS = 2500;
/** Load the next chapter when this few passages are left, so the show never waits. */
const LOOKAHEAD_PASSAGES = 4;
const KIDS_SNOW_INK = "#2b1608";
/** How far one reading runs ahead of the passage on screen: several pages of sentences. */
const READ_AHEAD_SENTENCES = 120;
const keyOfPassage = (p: Passage) => `${p.chapter}:${p.parts[0]!.block}:${p.parts[0]!.first}`;
/** Room kept for the toolbar (shown while paused) and a little air at the bottom. */
const RESERVE_TOP = 64;
const RESERVE_BOTTOM = 28;
/** Candy text is larger than in the other modes, since only one passage is on screen. */
const CANDY_TEXT_SCALE = 1.3;
/** Sound channels on the right side. Narration joins when it is on. */
const BASE_CHANNELS: CandyRightControl[] = ["music", "sounds"];
/** A long sentence that still overflows is shrunk, never below this share of the size. */
const MIN_FIT = 0.75;
/** Paused controls slide away after this long without a touch. */
const CONTROLS_IDLE_MS = 3500;
/** Stage ink and the signature accent: light lines on the dark stage, one warm colour. */
const INK = "#f4efe4";
const ACCENT = "#ff8a4c";

/**
 * Candy (the theatrical page, internally "perform"): the screen is a stage. Curtains open on a title card, then the book appears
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
  onChrome,
  storyStart,
  openChapter,
  appendNext,
  onFoley,
  onCurtainsOpen,
  character,
  sound,
  kids = false,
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
  /** After opening, the curtains draw fully away and the stage is full screen. */
  const [curtainsAway, setCurtainsAway] = useState(false);
  const [flash, setFlash] = useState<{ kind: "pause" | "play"; id: number } | null>(null);
  const [adjusting, setAdjusting] = useState<Adjusting | null>(null);
  const [fit, setFit] = useState(1);
  /** The first-time ghost tutorial, shown once when the first passage appears. */
  const [tutorial, setTutorial] = useState<"pending" | "showing" | "done">("pending");
  /** While paused, the controls slide away after a few idle seconds. */
  const [controlsAway, setControlsAway] = useState(false);
  const [activity, setActivity] = useState(0);
  const fullscreen = useFullscreen();
  const passageEl = useRef<HTMLDivElement | null>(null);
  /** The unrounded value while a side is being dragged, so small moves add up. */
  const dragValue = useRef<number | null>(null);

  // Passages are sized to what fits on this screen at this text size, so none needs scrolling.
  // Kids' books on wide screens: the text in the middle and larger, so it holds its own
  // against the bright picture-book stage.
  const kidsWide = kids && size.width >= 900 && size.width > size.height;
  const fontPx = settings.fontSize * CANDY_TEXT_SCALE * (kidsWide ? 1.3 : 1);
  // A translation under each passage takes about as much room again.
  const translating = useContext(TranslationContext).on;
  const capacity = useMemo(() => {
    if (size.width === 0) return undefined;
    const base = {
      width: size.width,
      height: size.height,
      reserveTop: RESERVE_TOP,
      reserveBottom: RESERVE_BOTTOM,
      centered: kidsWide,
    };
    const boxes = [false, true].map(
      (tall) => planStage({ ...base, hasFigures: settings.performFigures, side: "left", words: 40, tall }).text,
    );
    const fits = Math.min(...boxes.map((b) => passageCapacity(b, fontPx, settings.lineHeight)));
    return translating ? Math.max(12, Math.floor(fits / 2)) : fits;
  }, [size.width, size.height, settings.performFigures, settings.lineHeight, fontPx, translating, kidsWide]);
  const passages = useMemo(() => bookPassages(chapters, capacity), [chapters, capacity]);
  const scenes = useMemo(() => chapterScenes(chapters, character), [chapters, character]);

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
  const passageKey = passage ? keyOfPassage(passage) : "none";
  // The tutorial waits for the first passage, and holds the show while it is open.
  if (tutorial === "pending" && phase === "passages") setTutorial(tutorialSeen() ? "done" : "showing");
  const showingTutorial = tutorial === "showing";
  const [fittedKey, setFittedKey] = useState(passageKey);
  if (fittedKey !== passageKey) {
    setFittedKey(passageKey);
    setFit(1);
  }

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

  // The opening: curtains part, the title card holds, then the first passage. Shortly after
  // they part, the curtains leave the screen.
  useTicker(phase !== "curtains" && !curtainsAway, 2400, "away", () => setCurtainsAway(true));
  useTicker(phase === "curtains", reducedMotion ? CURTAIN_REDUCED_MS : CURTAIN_MS, "curtains", () => setPhase("title"));
  useTicker(phase === "title" && playing, TITLE_MS + settings.passagePause * 1000, "title", () => setPhase("passages"));
  // Each passage stays for its reading time at the reader's pace, plus the pause.
  // With narration on, the voice reads each passage and the next one comes when it is spoken.
  const canSpeak = useSpeechSupported();
  const [voiceBlocked, setVoiceBlocked] = useState(false);
  // Candy reads aloud with the book's studio narration or a device voice, unless the reader
  // chose no narrator or their audiobook.
  const narrator = useNarrator();
  const studio = studioBookOf(narrator) !== null;
  const narrating =
    settings.candyNarration && (canSpeak || studio) && narrator !== NO_NARRATOR && narrator !== AUDIOBOOK_NARRATOR;
  const sentences = useMemo(() => (passage && chapter ? passageSentences(passage, chapter) : []), [passage, chapter]);
  // A passage with knocking, a pounding heart, or a crash is felt as it appears.
  useEffect(() => {
    if (phase === "passages" && playing && !showingTutorial && sentences.length) feelText(sentences.join(" "));
  }, [sentences, phase, playing, showingTutorial]);

  // The voice is the clock and the stage follows it. One reading runs on from the passage on
  // screen through the passages loaded after it, so the voice prepares well ahead and never
  // stops between passages; when it reaches the next passage, the stage shows that one. Only
  // the reader moving the show (a swipe, a chapter, Skip intro) starts a new reading there.
  const [voiceKey, setVoiceKey] = useState<string | null>(null);
  const [voiceAt, setVoiceAt] = useState<{ key: string; sentence: number } | null>(null);
  const [seenKey, setSeenKey] = useState(passageKey);
  const [seek, setSeek] = useState(0);
  if (seenKey !== passageKey) {
    setSeenKey(passageKey);
    if (passageKey !== voiceKey) {
      setVoiceKey(null);
      setSeek((n) => n + 1);
    }
  }
  // Reading reached the end of what is loaded: the next chapter loads and reading carries on.
  const [waitingAfter, setWaitingAfter] = useState<string | null>(null);
  if (waitingAfter !== null) {
    const at = passages.findIndex((p) => keyOfPassage(p) === waitingAfter);
    const next = at >= 0 ? passages[at + 1] : undefined;
    if (next) {
      setWaitingAfter(null);
      setPlace(passageStart(next));
    } else if (finished) setWaitingAfter(null);
  }
  const live = useRef({ passages, chapters, passageKey, voiceAt, finished, appendNext });
  useEffect(() => {
    live.current = { passages, chapters, passageKey, voiceAt, finished, appendNext };
  });
  useEffect(() => {
    if (!narrating || phase !== "passages" || !playing || showingTutorial || atEnd) return;
    const now = live.current;
    const from = now.passages.findIndex((p) => keyOfPassage(p) === now.passageKey);
    if (from < 0) return;
    const items: { text: string; passage: Passage; key: string; sentence: number }[] = [];
    for (let i = from; i < now.passages.length && items.length < READ_AHEAD_SENTENCES; i++) {
      const p = now.passages[i]!;
      const ch = now.chapters.find((c) => c.index === p.chapter);
      if (!ch) break;
      passageSentences(p, ch).forEach((text, sentence) =>
        items.push({ text, passage: p, key: keyOfPassage(p), sentence }),
      );
    }
    // Resuming where the voice paused, within the passage on screen.
    const at = now.voiceAt;
    const resume =
      at && at.key === now.passageKey ? items.findIndex((it) => it.key === at.key && it.sentence === at.sentence) : 0;
    const list = items.slice(Math.max(0, resume));
    if (list.length === 0) return;
    return speakSequence(
      list.map((it) => it.text),
      { rate: settings.narrationRate, volume: settings.narrationVolume, voiceName: narrator },
      (i) => {
        const it = list[i]!;
        setVoiceAt({ key: it.key, sentence: it.sentence });
        if (it.key !== live.current.passageKey) {
          setVoiceKey(it.key);
          setPlace(passageStart(it.passage));
        }
      },
      () => {
        const last = list.at(-1)!;
        const all = live.current.passages;
        const found = all.findIndex((p) => keyOfPassage(p) === last.key);
        const next = found >= 0 ? all[found + 1] : undefined;
        if (next) setPlace(passageStart(next));
        else if (live.current.finished) setPlaying(false);
        else {
          setWaitingAfter(last.key);
          live.current.appendNext();
        }
      },
      // The device wants a tap before it speaks: pause and say so.
      () => {
        setPlaying(false);
        setVoiceBlocked(true);
      },
    );
  }, [
    narrating,
    phase,
    playing,
    showingTutorial,
    seek,
    atEnd,
    settings.narrationRate,
    settings.narrationVolume,
    narrator,
  ]);
  // The show pauses when the page is hidden, so the voice never reads on in the background.
  useEffect(() => {
    if (!playing) return;
    const onHide = () => document.visibilityState === "hidden" && setPlaying(false);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, [playing]);
  const holdMs = passage
    ? readingTimeMs(passage.words, settings.pace, MIN_PASSAGE_MS) + settings.passagePause * 1000
    : 0;
  useTicker(
    phase === "passages" && playing && !showingTutorial && passage !== null && !atEnd && !narrating,
    holdMs,
    passageKey,
    forward,
  );
  // With narration, the voice moves the show on. If it never finishes (a voice that stalls
  // or fails on this device), the show moves on anyway after twice the time it should take.
  const speakingMs = passage
    ? Math.max(holdMs, (passage.words / (150 * settings.narrationRate)) * 60_000 * 2 + 8000)
    : 0;
  useTicker(
    phase === "passages" && playing && !showingTutorial && passage !== null && !atEnd && narrating,
    speakingMs,
    `${passageKey}|voice`,
    forward,
  );

  const togglePlaying = useCallback(() => {
    // The tap that plays is when phones allow narration to start.
    if (!playing) {
      unlockSpeech();
      setVoiceBlocked(false);
    }
    setFlash((f) => ({ kind: playing ? "pause" : "play", id: (f?.id ?? 0) + 1 }));
    setPlaying(!playing);
  }, [playing]);

  // While paused, the toolbar and side controls show, then slide away when left alone.
  useTicker(!playing && !controlsAway && !showingTutorial, CONTROLS_IDLE_MS, String(activity), () =>
    setControlsAway(true),
  );
  const wake = useCallback(() => {
    setControlsAway(false);
    setActivity((n) => n + 1);
  }, []);
  useEffect(
    () => onChrome(!playing && !controlsAway && !showingTutorial),
    [playing, controlsAway, showingTutorial, onChrome],
  );

  const rightChannels: CandyRightControl[] = narrating ? [...BASE_CHANNELS, "narration"] : BASE_CHANNELS;
  const rightControl: CandyRightControl = rightChannels.includes(settings.candyRight)
    ? settings.candyRight
    : rightChannels[0]!;

  /** Each side's setting: its range and value now. Speed moves along the pace steps. */
  const rangeOf = (control: CandyLeftControl | CandyRightControl) => {
    const ranges = {
      brightness: { ...LIMITS.candyBrightness, value: settings.candyBrightness },
      // Speed moves along the pace steps, so slow speeds are as easy to reach as fast ones.
      speed: {
        min: 0,
        max: PACE_STOPS.length - 1,
        value: PACE_STOPS.indexOf(clampPace(settings.pace) as (typeof PACE_STOPS)[number]),
      },
      sounds: { ...LIMITS.soundVolume, value: settings.soundVolume },
      music: { ...LIMITS.musicVolume, value: settings.musicVolume },
      narration: { ...LIMITS.narrationVolume, value: settings.narrationVolume },
    } as const;
    return ranges[control];
  };
  const setControl = (control: CandyLeftControl | CandyRightControl, raw: number) => {
    if (control === "brightness") updateSettings({ candyBrightness: raw });
    else if (control === "speed") updateSettings({ pace: PACE_STOPS[Math.round(raw)]! });
    else if (control === "narration") updateSettings({ narrationVolume: raw });
    else if (control === "music") updateSettings({ musicVolume: raw });
    else updateSettings({ soundVolume: raw });
  };
  const levelOf = (control: CandyLeftControl | CandyRightControl) => {
    const r = rangeOf(control);
    return {
      level: (r.value - r.min) / (r.max - r.min),
      display: control === "speed" ? `${PACE_STOPS[Math.round(r.value)]} words/min` : `${Math.round(r.value * 100)}%`,
    };
  };

  /** A drag on one side changes its setting; a full screen height covers the whole range. */
  const adjust = (side: StageSide, delta: number) => {
    const control = side === "left" ? settings.candyLeft : rightControl;
    const r = rangeOf(control);
    const raw = Math.min(r.max, Math.max(r.min, (dragValue.current ?? r.value) + delta * (r.max - r.min)));
    dragValue.current = raw;
    setControl(control, raw);
    const level = (raw - r.min) / (r.max - r.min);
    setAdjusting({
      label: side === "left" ? LEFT_LABELS[settings.candyLeft] : RIGHT_LABELS[rightControl],
      level,
      display: control === "speed" ? `${PACE_STOPS[Math.round(raw)]} words/min` : `${Math.round(raw * 100)}%`,
    });
  };
  /** The sliders beside the side icons (for a mouse or keyboard): set a level from 0 to 1. */
  const setLevel = (side: StageSide, level: number) => {
    const control = side === "left" ? settings.candyLeft : rightControl;
    const r = rangeOf(control);
    setControl(control, r.min + level * (r.max - r.min));
    wake();
  };

  const gestures = useStageGestures({
    onTap: () => {
      wake();
      if (phase === "curtains") setPhase("title");
      else togglePlaying();
    },
    onDoubleTap: () => (fullscreen.supported ? fullscreen.toggle() : undefined),
    onActivity: () => !playing && controlsAway && wake(),
    onSwipe: (direction) => (direction > 0 ? forward() : back()),
    onAdjust: adjust,
    onAdjustEnd: () => {
      dragValue.current = null;
      setAdjusting(null);
    },
  });

  // A rare long sentence that still overflows is shrunk a little until it fits.
  useEffect(() => {
    const el = passageEl.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      if (el.scrollHeight > el.clientHeight + 1) setFit((f) => Math.max(MIN_FIT, f * 0.92));
    });
    return () => cancelAnimationFrame(frame);
  });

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
      if (e.key === " ") togglePlaying();
      else if (e.key === "ArrowRight") forward();
      else if (e.key === "ArrowLeft") back();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [forward, back, togglePlaying]);

  // The scene sets the place; the passage itself decides what the figures do and feel.
  const lastPart = passage?.parts.at(-1);
  const frame = passage && lastPart ? sceneAt(scenes, { chapter: passage.chapter, block: lastPart.block }) : null;
  const shot = useMemo(
    () =>
      passage && chapter && passage.kind === "text"
        ? directShot(passageText(passage, chapter), frame, index, character)
        : null,
    [passage, chapter, frame, index, character],
  );
  // The passage's own setting when it names one, otherwise the scene's; an empty stage is night.
  const setting = shot?.atmosphere ?? frame?.outputs.atmosphere ?? "none";
  // With no setting named, a story plays under the night sky; a book that talks to the
  // reader sits in a warm study.
  const atmosphere: AtmosphereId = setting !== "none" ? setting : character.expository ? "hearth" : "night";
  // Which of the setting's places this book shows: fixed per book and chapter, so the stage
  // does not change on every passage but each book (and each chapter) has its own look.
  const scenePlace = hashString(`${title}|${chapter?.index ?? 0}`);
  const directed = settings.performFigures ? shot : null;
  const foley = phase === "passages" && playing && directed ? foleyFor(directed) : null;
  useEffect(() => onFoley(foley), [foley, onFoley]);
  // The opening sting plays as the curtains part.
  const curtainsOpen = phase !== "curtains";
  useEffect(() => {
    if (curtainsOpen) onCurtainsOpen();
  }, [curtainsOpen, onCurtainsOpen]);
  // The kids' snow scene has a white ground: the cast is drawn in warm brown there, so it shows.
  const snowyKids = kids && (atmosphere === "snow" || atmosphere === "mountains");
  const castInk = snowyKids ? KIDS_SNOW_INK : INK;
  const performance = directed?.performance ?? null;
  // The cast changes sides when the action changes, so a new moment reads as a new scene.
  const side = ((performance?.action.length ?? 0) + (passage?.chapter ?? 0)) % 2 === 0 ? "right" : "left";
  const showing = phase === "passages" && passage !== null;
  const plan = planStage({
    centered: kidsWide,
    width: size.width,
    height: size.height,
    reserveTop: RESERVE_TOP,
    reserveBottom: RESERVE_BOTTOM,
    reserveSide: curtainsAway ? 0 : curtainFrameWidth(size.width),
    // At the end of the book the stage keeps room for the curtain call.
    hasFigures: showing && ((performance !== null && passage?.kind === "text") || (atEnd && settings.performFigures)),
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
    <main
      ref={stage}
      className={styles.stage}
      aria-label="Stage"
      style={
        {
          "--reading-size": `${fontPx * fit}px`,
          "--stage-brightness": settings.candyBrightness,
        } as React.CSSProperties
      }
      {...gestures.bind}
      onClick={(e) => e.stopPropagation()}
    >
      {settings.performScenery ? (
        <>
          <div key={`${atmosphere}-${scenePlace}`} className={`${styles.scenery} ${kids ? styles.kidsScenery : ""}`}>
            <SceneBackdrop
              kids={kids}
              kind={character.kind}
              creatures={{ dark: character.dark, dread: frame?.state.mood === "dread" }}
              variant={scenePlace}
              holiday={character.dark && (atmosphere === "night" || atmosphere === "graveyard" || atmosphere === "fog")}
              holidayStage
              atmosphere={atmosphere}
              accent={ACCENT}
              camera="drift"
              playing={playing && !reducedMotion}
              sky={false}
            />
          </div>
          {/* Outside the keyed scenery, so one scene's weather fades out as the next emerges. */}
          <div className={styles.living}>
            <Atmosphere
              atmosphere={atmosphere}
              playing={playing && phase !== "curtains"}
              clearSide={plan.text.x + plan.text.width / 2 > size.width / 2 ? "left" : "right"}
            />
          </div>
        </>
      ) : null}

      {phase === "title" ? (
        <div className={styles.titleCard} aria-live="polite">
          <h1 className={styles.titleText}>{title}</h1>
          <p className={styles.byline}>{author}</p>
        </div>
      ) : null}

      {showing && plan.figures && atEnd && settings.performFigures ? (
        <div className={`${styles.cast} ${snowyKids ? styles.castOnSnow : ""}`} style={box(plan.figures)}>
          <CurtainCall
            width={plan.figures.width}
            height={plan.figures.height}
            // The show has ended, but he finishes his bow.
            playing={!reducedMotion}
            ink={castInk}
            accent={ACCENT}
          />
        </div>
      ) : showing && plan.figures && directed ? (
        <div
          key={`${directed.blocking}-${directed.performance.action}-${side}`}
          className={`${styles.cast} ${snowyKids ? styles.castOnSnow : ""}`}
          style={box(plan.figures)}
        >
          <DirectedScene
            shot={directed}
            width={plan.figures.width}
            height={plan.figures.height}
            playing={playing && !reducedMotion}
            ink={castInk}
            accent={ACCENT}
          />
        </div>
      ) : null}

      {showing && chapter ? (
        // Screen readers hear each passage as it appears.
        <div className={styles.textArea} style={box(plan.text)} aria-live="polite">
          <div
            key={passageKey}
            ref={passageEl}
            className={`${styles.passage} ${passage.kind === "heading" ? styles.headingPassage : ""}`}
          >
            <PassageText passage={passage} chapter={chapter} />
            {atEnd ? <BookEnd title={title} author={author} /> : null}
          </div>
        </div>
      ) : null}

      <Curtains open={phase !== "curtains"} away={curtainsAway} onSkip={() => setPhase("title")} />

      {phase !== "passages" || (passage?.chapter ?? storyStart) < storyStart ? (
        <button
          type="button"
          className={styles.skip}
          // Its own tap, not a stage gesture.
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            skipIntro();
          }}
        >
          Skip intro
        </button>
      ) : null}

      {showingTutorial ? <CandyTutorial onDone={() => setTutorial("done")} /> : null}
      {voiceBlocked ? (
        <p className={styles.notice} role="status">
          Tap to start the voice.
        </p>
      ) : null}
      <StageControls
        showChoices={!playing && phase === "passages" && adjusting === null && !controlsAway && !showingTutorial}
        left={settings.candyLeft}
        right={rightControl}
        rightOptions={rightChannels}
        onLeft={(candyLeft) => updateSettings({ candyLeft })}
        onRight={(candyRight) => updateSettings({ candyRight })}
        adjusting={adjusting}
        flash={flash}
        sound={sound}
        levels={{ left: levelOf(settings.candyLeft), right: levelOf(rightControl) }}
        onLevel={setLevel}
      />
    </main>
  );
}

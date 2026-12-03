"use client";

import { diagnose } from "@/lib/diagnostics";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Chapter } from "@/lib/content/types";
import { naturalVoiceFor, prepareAhead } from "@/lib/audio/natural";
import { speakSequence, unlockSpeech } from "@/lib/audio/speech";
import { sentenceDurationMs } from "@/lib/reading/pace";
import { firstSentenceFrom, nextSentence, sentenceAt, type SentencePosition } from "@/lib/reading/position";
import { updateSettings, useReaderSettings } from "@/lib/reading/settings";
import type { ReaderViewHandle } from "./readerView";
import { useTicker } from "./useTicker";

/**
 * Follow-along reading: the current sentence is highlighted and moves on at the reader's
 * pace, and the reading view (scroll or pages) keeps it in view. With narration on, the
 * device voice reads each sentence aloud and the highlight moves when the voice finishes.
 * Moving by hand calls `interrupt`, which pauses; playing again picks up from what the
 * reader sees.
 */
/** Sentences handed to the voice in one run. */
const NARRATION_RUN = 30;

export function useFollowAlong(chapters: Chapter[], view: RefObject<ReaderViewHandle | null>, finished: boolean) {
  const { pace, narrationVoice, narrationVolume, narrationRate } = useReaderSettings();
  const [narrating, setNarrating] = useState(false);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<SentencePosition | null>(null);
  /** Set when the device refused to speak; the reader taps play to start the voice. */
  const [voiceBlocked, setVoiceBlocked] = useState(false);

  const fromView = useCallback((): SentencePosition | null => {
    const top = view.current?.topBlock();
    return top ? firstSentenceFrom(chapters, top) : null;
  }, [chapters, view]);

  const play = useCallback(() => {
    // Called from the reader's tap, which is when phones allow the voice to start.
    unlockSpeech();
    setVoiceBlocked(false);
    setPosition((p) => p ?? fromView());
    setPlaying(true);
  }, [fromView]);

  const start = useCallback(() => {
    setActive(true);
    play();
  }, [play]);

  const stop = useCallback(() => {
    setActive(false);
    setPlaying(false);
    setPosition(null);
    setNarrating(false);
  }, []);

  // With a natural narrator, the first sentences where the reader is are made while they
  // read, so Listen starts at once. Checked every few seconds; only a new place asks again.
  useEffect(() => {
    if (!naturalVoiceFor(narrationVoice) || (narrating && playing)) return;
    let last = "";
    const warm = () => {
      if (document.visibilityState !== "visible") return;
      const at = fromView();
      if (!at) return;
      const key = `${at.chapter}:${at.block}:${at.sentence}`;
      if (key === last) return;
      last = key;
      const texts: string[] = [];
      for (let p: SentencePosition | null = at; p && texts.length < 2; p = nextSentence(chapters, p))
        texts.push(sentenceAt(chapters, p));
      prepareAhead(narrationVoice, texts, narrationRate, "reader-place");
    };
    const first = setTimeout(warm, 800);
    const timer = setInterval(warm, 3000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [narrationVoice, narrationRate, narrating, playing, fromView, chapters]);

  /** Starts following with the voice reading aloud. */
  const listen = useCallback(() => {
    diagnose("listen-tap", { speech: typeof speechSynthesis !== "undefined" });
    setNarrating(true);
    setActive(true);
    play();
  }, [play]);

  const pause = useCallback(() => setPlaying(false), []);
  const setPace = useCallback((wpm: number) => updateSettings({ pace: wpm }), []);

  /** The reader moved by hand: pause, and start from their new place next time. */
  const interrupt = useCallback(() => {
    setPlaying(false);
    setPosition(null);
  }, []);

  // Move on one sentence at a time. At the end of what is shown, ask the view for the next
  // chapter (the ticker runs again when it arrives) unless the book has ended.
  const advance = useCallback(() => {
    const next = position && nextSentence(chapters, position);
    if (next) setPosition(next);
    else if (finished) setPlaying(false);
    else view.current?.showMore();
  }, [position, chapters, finished, view]);

  const delay = position ? sentenceDurationMs(sentenceAt(chapters, position), pace) : 0;
  // The key changes when the position moves or a chapter loads, which restarts the wait.
  const key = `${position?.chapter}:${position?.block}:${position?.sentence}|${chapters.map((c) => c.index).join(",")}`;
  useTicker(playing && position !== null && !narrating, delay, key, advance);

  // With narration, the voice sets the pace. Sentences are queued with the voice so it reads
  // without a pause between them; the highlight moves as each one starts. When the run
  // ends, the next one starts from the following sentence (loading the next chapter if needed).
  const positionRef = useRef(position);
  const chaptersRef = useRef(chapters);
  const finishedRef = useRef(finished);
  useEffect(() => {
    positionRef.current = position;
    chaptersRef.current = chapters;
    finishedRef.current = finished;
  });
  const [run, setRun] = useState(0);
  // Reading aloud stops when the page is hidden (another app, a locked screen): phones do
  // not reliably pause a voice in the background. Play carries on from the same sentence.
  useEffect(() => {
    if (!narrating || !playing) return;
    const onHide = () => document.visibilityState === "hidden" && setPlaying(false);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, [narrating, playing]);
  const waitingForMore = useRef(false);
  useEffect(() => {
    if (!narrating || !playing) return;
    const all = chaptersRef.current;
    const start = positionRef.current;
    if (!start) return;
    const list: SentencePosition[] = [];
    for (let p: SentencePosition | null = start; p && list.length < NARRATION_RUN; p = nextSentence(all, p))
      list.push(p);
    return speakSequence(
      list.map((p) => sentenceAt(all, p)),
      { rate: narrationRate, volume: narrationVolume, voiceName: narrationVoice },
      (i) => {
        setPosition(list[i]!);
        // Near the end of this run, the natural voice prepares the start of the next one.
        if (i === list.length - 4 || (list.length < 4 && i === 0)) {
          const upcoming: string[] = [];
          for (let p = nextSentence(all, list.at(-1)!); p && upcoming.length < 3; p = nextSentence(all, p))
            upcoming.push(sentenceAt(all, p));
          prepareAhead(narrationVoice, upcoming, narrationRate);
        }
      },
      () => {
        const next = nextSentence(chaptersRef.current, list.at(-1)!);
        if (next) {
          positionRef.current = next;
          setPosition(next);
          setRun((r) => r + 1);
        } else if (finishedRef.current) setPlaying(false);
        else {
          waitingForMore.current = true;
          view.current?.showMore();
        }
      },
      () => {
        setPlaying(false);
        setVoiceBlocked(true);
      },
    );
  }, [narrating, playing, run, narrationRate, narrationVolume, narrationVoice, view]);
  // The next chapter arrived while the voice waited for it: carry on reading.
  useEffect(() => {
    if (!waitingForMore.current || !narrating || !playing) return;
    const last = positionRef.current;
    const next = last && nextSentence(chapters, last);
    if (!next) return;
    waitingForMore.current = false;
    positionRef.current = next;
    queueMicrotask(() => {
      setPosition(next);
      setRun((r) => r + 1);
    });
  }, [chapters, narrating, playing]);

  // Keep the highlighted sentence in view.
  useEffect(() => {
    if (active && position) view.current?.reveal(position);
  }, [active, position, view]);

  return {
    active,
    playing,
    position,
    pace,
    narrating,
    voiceBlocked,
    start,
    listen,
    stop,
    play,
    pause,
    interrupt,
    setPace,
    setNarrating,
  };
}

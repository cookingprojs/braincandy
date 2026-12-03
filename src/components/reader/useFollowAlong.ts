"use client";

import { diagnose } from "@/lib/diagnostics";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { Chapter } from "@/lib/content/types";
import { rateForPace, speakSentence, unlockSpeech } from "@/lib/audio/speech";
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
export function useFollowAlong(chapters: Chapter[], view: RefObject<ReaderViewHandle | null>, finished: boolean) {
  const { pace, narrationVoice, narrationVolume } = useReaderSettings();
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

  // With narration, the voice sets the pace: the next sentence comes when this one is spoken.
  const sentence = position ? sentenceAt(chapters, position) : "";
  const advanceRef = useRef(advance);
  useEffect(() => {
    advanceRef.current = advance;
  });
  useEffect(() => {
    if (!narrating || !playing || !position) return;
    return speakSentence(
      sentence,
      { rate: rateForPace(pace), volume: narrationVolume, voiceName: narrationVoice },
      () => advanceRef.current(),
      () => {
        setPlaying(false);
        setVoiceBlocked(true);
      },
    );
  }, [narrating, playing, position, sentence, pace, narrationVolume, narrationVoice]);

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

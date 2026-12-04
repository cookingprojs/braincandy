"use client";

import { speakable } from "@/lib/content/parse/furniture";
import { speakStudio, studioBookOf, unlockStudio } from "./studio";
import { diagnose } from "@/lib/diagnostics";
import {
  naturalDownloaded,
  naturalReady,
  naturalVoiceFor,
  prepareNaturalVoice,
  speakNatural,
  unlockNatural,
} from "./natural";
import { useSyncExternalStore } from "react";

/**
 * Narration with the device's own voices (the Web Speech API). It is free, has no usage
 * limit, and works offline once the device has its voices. Sentences are spoken one at a
 * time, so the highlight and the reading position move with the voice, and pausing simply
 * stops the current sentence (browsers' own pause is unreliable) and starts it again later.
 */

const noSubscribe = () => () => {};

/** Whether this browser can narrate, as React state (false while rendering on the server). */
export function useSpeechSupported(): boolean {
  return useSyncExternalStore(noSubscribe, speechSupported, () => false);
}

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/** Words per minute at the normal speaking rate (rate 1) of most device voices. */
const WPM_AT_RATE_1 = 180;

/**
 * The speaking rate for a reading pace, kept within what voices can say clearly (about 75 to
 * 540 words a minute). Beyond that the highlight still follows the voice, which sets the pace.
 */
export function rateForPace(wpm: number): number {
  return Math.min(3, Math.max(0.4, Math.round((wpm / WPM_AT_RATE_1) * 100) / 100));
}

/** Voices that usually sound most natural, preferred in this order when available. */
const PREFERRED = [/natural/i, /neural/i, /premium|enhanced/i, /google/i, /samantha|daniel|serena|karen|moira/i];

/** The best English voice on this device, or the chosen one when it exists. */
export function pickVoice(voices: SpeechSynthesisVoice[], chosen: string): SpeechSynthesisVoice | null {
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const named = voices.find((v) => v.name === chosen);
  if (named) return named;
  for (const pattern of PREFERRED) {
    const match = english.find((v) => pattern.test(v.name));
    if (match) return match;
  }
  return english.find((v) => v.default) ?? english[0] ?? voices[0] ?? null;
}

const listeners = new Set<() => void>();
let cachedVoices: SpeechSynthesisVoice[] = [];

function readVoices(): SpeechSynthesisVoice[] {
  if (!speechSupported()) return cachedVoices;
  const list = window.speechSynthesis.getVoices();
  if (list.length !== cachedVoices.length) cachedVoices = list;
  return cachedVoices;
}

function subscribe(notify: () => void): () => void {
  if (!speechSupported()) return () => {};
  listeners.add(notify);
  // Voices load asynchronously in most browsers.
  const onChange = () => listeners.forEach((n) => n());
  window.speechSynthesis.addEventListener("voiceschanged", onChange);
  return () => {
    listeners.delete(notify);
    window.speechSynthesis.removeEventListener("voiceschanged", onChange);
  };
}

/** The device's voices, updated when they finish loading. */
export function useVoices(): SpeechSynthesisVoice[] {
  return useSyncExternalStore(subscribe, readVoices, () => cachedVoices);
}

/**
 * Phones (Safari on iPhone in particular) let a page speak only if speaking starts from a
 * tap. Call this from the tap that turns narration on or resumes it: it speaks a silent
 * utterance there, which unlocks the voice for the sentences that follow.
 */
let unlocked = false;
export function unlockSpeech(): void {
  // A natural voice plays through the page's audio, which also needs the tap.
  unlockNatural();
  unlockStudio();
  if (!speechSupported() || unlocked) return;
  try {
    const silent = new SpeechSynthesisUtterance(" ");
    silent.volume = 0;
    window.speechSynthesis.speak(silent);
    unlocked = true;
    diagnose("voice-unlock", { voices: window.speechSynthesis.getVoices().length });
  } catch {
    // Narration then reports that the voice could not start.
  }
}

export interface SpeakOptions {
  rate: number;
  volume: number;
  voiceName: string;
  /** Voice pitch, 1 is the voice's own. A little lower sounds more like a trailer voice. */
  pitch?: number;
}

/**
 * Speaks one sentence. Calls `onDone` when it has been spoken (not when it is cancelled), and
 * `onBlocked` if the device refuses to speak (it needs a tap first). Returns a function that
 * stops it.
 */
/**
 * A natural voice the reader chose: ready, or on the device and loading (from the device,
 * never downloading), in which case reading waits a moment for it. One not downloaded yet
 * leaves the device's own voice to read.
 */
function readyNatural(voiceName: string) {
  const natural = naturalVoiceFor(voiceName);
  if (!natural) return { natural: null, loading: false, fallback: voiceName };
  if (naturalReady(natural.id)) return { natural, loading: false, fallback: voiceName };
  if (naturalDownloaded(natural.id)) return { natural, loading: true, fallback: "" };
  return { natural: null, loading: false, fallback: "" };
}

/** Waits for a natural voice on the device to load, then reads; the device voice reads if it cannot. */
function afterLoading(voiceName: string, read: () => () => void, fallback: () => () => void): () => void {
  const natural = naturalVoiceFor(voiceName)!;
  let stop: (() => void) | null = null;
  let cancelled = false;
  void prepareNaturalVoice(natural).then((ok) => {
    if (!cancelled) stop = ok ? read() : fallback();
  });
  return () => {
    cancelled = true;
    stop?.();
  };
}

export function speakSentence(
  text: string,
  options: SpeakOptions,
  onDone: () => void,
  onBlocked?: () => void,
): () => void {
  // Symbols and broken characters are read silently, never spelled out.
  if (!speakable(text)) text = "";
  const studio = studioBookOf(options.voiceName);
  if (studio) return speakStudio(studio, [text], options, () => {}, onDone, onBlocked);
  const { natural, loading, fallback } = readyNatural(options.voiceName);
  if (natural && loading)
    return afterLoading(
      options.voiceName,
      () => speakNatural([text], options, () => {}, onDone, onBlocked),
      () => speakSentence(text, { ...options, voiceName: "" }, onDone, onBlocked),
    );
  if (natural) return speakNatural([text], options, () => {}, onDone, onBlocked);
  options = { ...options, voiceName: fallback };
  if (!speechSupported() || !text.trim()) {
    const timer = setTimeout(onDone, 0);
    return () => clearTimeout(timer);
  }
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text.replace(/_/g, ""));
  const voice = pickVoice(synth.getVoices(), options.voiceName);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }
  utterance.rate = options.rate;
  if (options.pitch) utterance.pitch = options.pitch;
  utterance.volume = options.volume;
  let cancelled = false;
  utterance.onstart = () => diagnose("voice-start", { voice: voice?.name ?? "default" });
  utterance.onend = () => {
    diagnose("voice-end");
    if (!cancelled) onDone();
  };
  utterance.onerror = (e) => {
    diagnose("voice-error", { error: e.error });
    if (cancelled || e.error === "canceled" || e.error === "interrupted") return;
    // The device needs a tap before it speaks: stop and say so, rather than racing ahead silently.
    if (e.error === "not-allowed") {
      unlocked = false;
      onBlocked?.();
      return;
    }
    // Any other voice error should not stall the reading: move on as if it had been spoken.
    onDone();
  };
  // Android drops a sentence spoken in the same moment as a cancel, so speak a beat later.
  const busy = synth.speaking || synth.pending;
  diagnose("voice-speak", {
    voices: synth.getVoices().length,
    voice: voice?.name ?? "none",
    lang: voice?.lang ?? "",
    busy,
    paused: synth.paused,
  });
  if (busy) synth.cancel();
  const timer = setTimeout(() => !cancelled && synth.speak(utterance), busy ? 80 : 0);
  return () => {
    cancelled = true;
    clearTimeout(timer);
    synth.cancel();
  };
}

/** Sentences handed to the voice ahead of the one being spoken, so there is no gap between them. */
const QUEUE_AHEAD = 2;

/**
 * Speaks sentences one after another with no pause between them: the next sentences are
 * queued with the voice before the current one ends. `onSentence(i)` fires as sentence i
 * starts (to move the highlight), `onDone` after the last. Returns a function that stops it.
 */
export function speakSequence(
  texts: string[],
  options: SpeakOptions,
  onSentence: (index: number) => void,
  onDone: () => void,
  onBlocked?: () => void,
): () => void {
  // Symbols and broken characters are read silently, never spelled out.
  texts = texts.map((t) => (speakable(t) ? t : ""));
  const studio = studioBookOf(options.voiceName);
  if (studio) return speakStudio(studio, texts, options, onSentence, onDone, onBlocked);
  const { natural, loading, fallback } = readyNatural(options.voiceName);
  if (natural && loading && texts.length > 0)
    return afterLoading(
      options.voiceName,
      () => speakNatural(texts, options, onSentence, onDone, onBlocked),
      () => speakSequence(texts, { ...options, voiceName: "" }, onSentence, onDone, onBlocked),
    );
  if (natural && texts.length > 0) return speakNatural(texts, options, onSentence, onDone, onBlocked);
  options = { ...options, voiceName: fallback };
  if (!speechSupported() || texts.length === 0) {
    const timer = setTimeout(onDone, 0);
    return () => clearTimeout(timer);
  }
  const synth = window.speechSynthesis;
  const voice = pickVoice(synth.getVoices(), options.voiceName);
  let cancelled = false;
  let queued = 0;

  const queueNext = () => {
    if (cancelled || queued >= texts.length) return;
    const i = queued++;
    const utterance = new SpeechSynthesisUtterance(texts[i]!.replace(/_/g, ""));
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.rate = options.rate;
    utterance.volume = options.volume;
    if (options.pitch) utterance.pitch = options.pitch;
    utterance.onstart = () => {
      if (cancelled) return;
      diagnose("voice-start", { voice: voice?.name ?? "default", index: i });
      onSentence(i);
    };
    const finished = () => {
      if (cancelled) return;
      if (i === texts.length - 1) onDone();
      else queueNext();
    };
    utterance.onend = finished;
    utterance.onerror = (e) => {
      if (cancelled || e.error === "canceled" || e.error === "interrupted") return;
      diagnose("voice-error", { error: e.error });
      if (e.error === "not-allowed") {
        unlocked = false;
        cancelled = true;
        onBlocked?.();
        return;
      }
      finished();
    };
    synth.speak(utterance);
  };

  const busy = synth.speaking || synth.pending;
  diagnose("voice-sequence", {
    sentences: texts.length,
    voices: synth.getVoices().length,
    voice: voice?.name ?? "none",
  });
  if (busy) synth.cancel();
  const timer = setTimeout(
    () => {
      for (let k = 0; k <= QUEUE_AHEAD; k++) queueNext();
    },
    busy ? 80 : 0,
  );
  return () => {
    cancelled = true;
    clearTimeout(timer);
    synth.cancel();
  };
}

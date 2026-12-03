"use client";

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

export interface SpeakOptions {
  rate: number;
  volume: number;
  voiceName: string;
}

/**
 * Speaks one sentence. Calls `onDone` when it has been spoken (not when it is cancelled).
 * Returns a function that stops it.
 */
export function speakSentence(text: string, options: SpeakOptions, onDone: () => void): () => void {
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
  utterance.volume = options.volume;
  let cancelled = false;
  utterance.onend = () => !cancelled && onDone();
  // A voice error should not stall the reading: move on as if it had been spoken.
  utterance.onerror = (e) => !cancelled && e.error !== "canceled" && e.error !== "interrupted" && onDone();
  synth.cancel();
  synth.speak(utterance);
  return () => {
    cancelled = true;
    synth.cancel();
  };
}

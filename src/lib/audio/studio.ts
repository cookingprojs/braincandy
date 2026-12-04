"use client";

import { useSyncExternalStore } from "react";
import { narratedChapters } from "@/components/covers/media-store";
import { diagnose } from "@/lib/diagnostics";
import { AUDIOBOOK_NARRATOR, NO_NARRATOR, useReaderSettings } from "@/lib/reading/settings";
import { narrationKey, narrationText } from "./narration-key";

/**
 * The studio narrator: a book's first chapters read by a studio-quality voice recorded ahead
 * of time, one clip per sentence (see `lib/ai/narration.ts`). Nothing is made on the phone,
 * so it is ready the moment the book opens: the sentences ahead are fetched while one plays,
 * sentences already heard stay in memory for going back, and pausing keeps the place within
 * the sentence, so Play carries on from the same word.
 */
export const STUDIO_PREFIX = "studio:";

/** The narrator name for a book's studio narration. */
export const studioVoiceFor = (bookId: string) => `${STUDIO_PREFIX}${bookId}`;
export function studioBookOf(voiceName: string): string | null {
  return voiceName.startsWith(STUDIO_PREFIX) ? voiceName.slice(STUDIO_PREFIX.length) : null;
}
export const studioAvailable = (bookId: string | null) => Boolean(bookId && narratedChapters(bookId).length > 0);

// The book open in the reader, set by the reader as it opens and cleared as it closes.
let book: string | null = null;
const listeners = new Set<() => void>();
export function setStudioBook(bookId: string | null): void {
  if (book === bookId) return;
  book = bookId;
  listeners.forEach((n) => n());
}
export function useStudioBook(): string | null {
  return useSyncExternalStore(
    (n) => {
      listeners.add(n);
      return () => listeners.delete(n);
    },
    () => book,
    () => null,
  );
}

/** Which narrator reads: the book's studio narration where it has one, unless the reader chose otherwise. */
export function narratorFor(voice: string, studio: boolean, bookId: string | null): string {
  if (!studio || voice === NO_NARRATOR || voice === AUDIOBOOK_NARRATOR || !studioAvailable(bookId)) return voice;
  return studioVoiceFor(bookId!);
}

/** The narrator for the book being read. */
export function useNarrator(): string {
  const { narrationVoice, studioNarrator } = useReaderSettings();
  return narratorFor(narrationVoice, studioNarrator, useStudioBook());
}

// Clips as object URLs, newest last. Kept for going back; the oldest are let go.
const KEEP = 200;
const clips = new Map<string, Promise<string | null>>();
function clip(bookId: string, text: string): Promise<string | null> {
  const key = `${bookId}|${narrationKey(text)}`;
  const known = clips.get(key);
  if (known) {
    // Used again: it moves to the newest end.
    clips.delete(key);
    clips.set(key, known);
    return known;
  }
  const made = fetch(`/api/books/${encodeURIComponent(bookId)}/narration/${narrationKey(text)}`)
    .then(async (r) => (r.ok ? URL.createObjectURL(await r.blob()) : null))
    .catch(() => null);
  clips.set(key, made);
  while (clips.size > KEEP) {
    const [oldest, url] = clips.entries().next().value!;
    clips.delete(oldest);
    void url.then((u) => u && setTimeout(() => URL.revokeObjectURL(u), 60_000));
  }
  return made;
}

/** Fetches the clips for sentences that come next, so each starts the moment it is due. */
export function prefetchStudio(bookId: string, texts: string[]): void {
  for (const t of texts.slice(0, 20)) if (narrationText(t)) void clip(bookId, t);
}

// One audio element for the whole visit: phones allow it to play once a tap has started it.
let element: HTMLAudioElement | null = null;
let unlocked = false;
function player(): HTMLAudioElement {
  if (!element) {
    element = new Audio();
    element.preload = "auto";
    element.preservesPitch = true;
  }
  return element;
}
/** A moment of silence (WAV), played from the reader's tap so later sentences may play. */
function silence(): string {
  const samples = 800;
  const bytes = new Uint8Array(44 + samples * 2);
  const view = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, 16000, true);
  view.setUint32(28, 32000, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }));
}
export function unlockStudio(): void {
  if (unlocked || typeof window === "undefined") return;
  const el = player();
  if (!el.paused) return;
  el.src = silence();
  void el
    .play()
    .then(() => (unlocked = true))
    .catch(() => {
      // Asked again on the next tap.
    });
}

// Where the voice stopped within a sentence, so Play carries on from there.
let resumeAt: { key: string; time: number; at: number } | null = null;
const RESUME_FOR_MS = 30 * 60_000;
/** Sentences ahead of the one being heard that are fetched while it plays: about a page. */
const AHEAD = 16;

/**
 * Reads sentences one after another with the book's studio narration. `onSentence(i)` fires
 * as sentence i starts, `onDone` after the last, `onBlocked` if the phone will not play before
 * a tap. A sentence without a clip is read silently at the reader's pace. Returns a function
 * that stops it and remembers the place within the sentence.
 */
export function speakStudio(
  bookId: string,
  texts: string[],
  options: { rate: number; volume: number },
  onSentence: (index: number) => void,
  onDone: () => void,
  onBlocked?: () => void,
): () => void {
  let cancelled = false;
  let current = -1;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const keys = texts.map((t) => narrationKey(t));
  const el = player();
  const play = async (i: number) => {
    if (cancelled) return;
    if (i >= texts.length) return onDone();
    prefetchStudio(bookId, texts.slice(i, i + AHEAD + 1));
    const text = texts[i]!;
    if (!narrationText(text)) return void play(i + 1);
    const url = await clip(bookId, text);
    if (cancelled) return;
    if (!url) {
      // Not recorded: the highlight moves on at a calm reading pace, and the voice picks up again after.
      current = -1;
      onSentence(i);
      const words = narrationText(text).split(" ").length;
      timer = setTimeout(() => void play(i + 1), Math.max(1200, (words / (180 * options.rate)) * 60_000));
      return;
    }
    current = i;
    el.onended = () => !cancelled && void play(i + 1);
    el.onerror = () => !cancelled && void play(i + 1);
    el.src = url;
    el.volume = Math.max(0, Math.min(1, options.volume));
    el.defaultPlaybackRate = options.rate;
    el.playbackRate = options.rate;
    const from = i === 0 && resumeAt && resumeAt.key === keys[0] && Date.now() - resumeAt.at < RESUME_FOR_MS;
    if (from) {
      const time = resumeAt!.time;
      el.addEventListener("loadedmetadata", () => (el.currentTime = time), { once: true });
    }
    resumeAt = null;
    onSentence(i);
    try {
      await el.play();
      unlocked = true;
    } catch (error) {
      if (cancelled) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        cancelled = true;
        diagnose("studio-blocked");
        return onBlocked?.();
      }
      void play(i + 1);
    }
  };
  void play(0);
  return () => {
    cancelled = true;
    if (timer) clearTimeout(timer);
    if (current >= 0 && !el.ended && el.currentTime > 0.3)
      resumeAt = { key: keys[current]!, time: Math.max(0, el.currentTime - 0.4), at: Date.now() };
    el.onended = null;
    el.onerror = null;
    el.pause();
  };
}

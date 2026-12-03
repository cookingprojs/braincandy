"use client";

import { useSyncExternalStore } from "react";
import { AmbientEngine } from "@/components/audio/AmbientEngine";
import { MUSIC, type Track } from "@/lib/audio/library";
import {
  NATURAL_PREFIX,
  naturalReady,
  prepareAhead,
  prepareNaturalVoice,
  trailerNaturalVoice,
  useNaturalState,
} from "@/lib/audio/natural";
import { speakSentence, speechSupported, unlockSpeech } from "@/lib/audio/speech";
import { currentSettings } from "@/lib/reading/settings";
import { pickTexture, type AtmosphereId } from "@/lib/scene/mapping";
import type { TrailerStyleId } from "@/lib/trailers/style";

/**
 * Sound for trailers: the opening scene's atmosphere (rain, wind, a fire), music in the
 * trailer's genre, and a voice-over of its lines. On by default; browsers let sound start
 * only after the reader's first tap, so it starts then. The speaker button turns it off (or
 * on) for the visit. Only the trailer being watched is heard: each player owns the sound
 * while it plays, and trailers cut between each other in half a second. One engine serves
 * the discovery page, separate from the reader's, and it pauses when the page is hidden.
 */
const KEY = "braincandy:trailer-sound";
/** Trailers cut between each other: sound leaves and arrives this fast. */
const CUT_SECONDS = 0.5;

const MUSIC_FOR_STYLE: Record<TrailerStyleId, string> = {
  dread: "ghost-story",
  mystery: "hidden-agenda",
  romance: "fireflies-and-stardust",
  wonder: "dreamer",
  adventure: "celtic-impulse",
  classic: "gymnopedie-no-1",
};

const EMPTY_STATE = { environment: null, weather: null, time: null, mood: null, action: null, cast: 0 };

let engine: AmbientEngine | null = null;
const listeners = new Set<() => void>();
/** The trailer whose sound is playing, so a trailer leaving the screen only silences its own. */
let owner: string | null = null;

function readOn(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

let on = false;
let loaded = false;
function current(): boolean {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    on = readOn();
  }
  return on;
}

export function useTrailerSoundOn(): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    current,
    () => true,
  );
}

/** Turns trailer sound on or off. Must be called from the reader's tap. */
export function setTrailerSound(next: boolean): void {
  on = next;
  loaded = true;
  try {
    window.sessionStorage.setItem(KEY, next ? "on" : "off");
  } catch {
    // Lasts for this page only.
  }
  engine ??= new AmbientEngine();
  if (next) {
    unlockSpeech();
    engine.setVolumes({ sounds: 0.6, music: 0.7 });
    void engine.start();
  } else {
    engine.stop();
  }
  listeners.forEach((n) => n());
}

/**
 * The narrator alone can be muted too, keeping the scene and music: the reader's choice
 * lasts for the visit, like the sound button.
 */
const VOICE_KEY = "braincandy:trailer-voice";
let voiceOn = true;
let voiceLoaded = false;
function currentVoice(): boolean {
  if (!voiceLoaded && typeof window !== "undefined") {
    voiceLoaded = true;
    try {
      voiceOn = window.sessionStorage.getItem(VOICE_KEY) !== "off";
    } catch {
      voiceOn = true;
    }
  }
  return voiceOn;
}

export function useTrailerVoiceOn(): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    currentVoice,
    () => true,
  );
}

/** Mutes or unmutes the trailer narrator. Must be called from the reader's tap. */
export function setTrailerVoice(next: boolean): void {
  voiceOn = next;
  voiceLoaded = true;
  try {
    window.sessionStorage.setItem(VOICE_KEY, next ? "on" : "off");
  } catch {
    // Lasts for this page only.
  }
  if (next) unlockSpeech();
  else stopVoice?.();
  listeners.forEach((n) => n());
}

/** With sound on by default, the reader's first tap anywhere starts the audio device and the voice. */
let waking = false;
function wakeOnFirstTap() {
  if (waking || typeof document === "undefined") return;
  waking = true;
  const wake = () => {
    if (currentVoice()) unlockSpeech();
    if (current() && engine && !engine.running && mounted > 0) void engine.start();
  };
  document.addEventListener("pointerdown", wake, { capture: true });
  document.addEventListener("keydown", wake, { capture: true });
}

/** The trailer being watched takes the sound; `player` identifies that player on the page. */
export function playTrailerSound(player: string, scene: { atmosphere: AtmosphereId; style: TrailerStyleId }): void {
  wakeOnFirstTap();
  if (owner !== player) stopVoice?.();
  // The trailer owns the narrator even with music and scene sound off: they are separate switches.
  owner = player;
  if (!current()) return;
  engine ??= new AmbientEngine();
  void engine.start();
  const track: Track | null = MUSIC.find((t) => t.id === MUSIC_FOR_STYLE[scene.style]) ?? null;
  engine.setTexture(pickTexture(EMPTY_STATE, scene.atmosphere), CUT_SECONDS);
  engine.setMusic(track, CUT_SECONDS, player);
}

/** A trailer that pauses, ends, or leaves the screen gives its sound back at once. */
export function stopTrailerSound(player: string): void {
  if (owner !== player) return;
  owner = null;
  stopVoice?.();
  engine?.setTexture("none", CUT_SECONDS);
  engine?.setMusic(null, CUT_SECONDS);
}

/**
 * The voice-over: the owning trailer's line, read by the device voice at the trailer's pace,
 * with the music stepping back under it. A new line, or another trailer, stops the one
 * before. `onEnd` tells the player when the voice has finished, so the next line waits for it.
 */
let stopVoice: (() => void) | null = null;
export function speakTrailerLine(
  player: string,
  text: string,
  style: TrailerStyleId,
  onEnd: () => void,
  line?: { bookId: string; index: number; fallback: boolean },
): boolean {
  if (!currentVoice() || owner !== player) return false;
  stopVoice?.();
  engine?.setDucked(true);
  const finish = () => {
    engine?.setDucked(false);
    onEnd();
  };
  // The trailer's own recorded voice-over line (Workers AI), when there is one.
  if (line) {
    let cancelled = false;
    let audio: HTMLAudioElement | null = null;
    let stopFallback: (() => void) | null = null;
    void voiceLine(line.bookId, line.index).then((url) => {
      if (cancelled) return;
      if (url) {
        audio = new Audio(url);
        audio.onended = finish;
        audio.onerror = finish;
        void audio.play().catch(finish);
      } else if (line.fallback && speechSupported()) stopFallback = deviceLine(text, style, finish);
      else finish();
    });
    stopVoice = () => {
      cancelled = true;
      audio?.pause();
      stopFallback?.();
      engine?.setDucked(false);
      stopVoice = null;
      onEnd();
    };
    return true;
  }
  if (!speechSupported()) {
    engine?.setDucked(false);
    return false;
  }
  const cancel = deviceLine(text, style, finish);
  stopVoice = () => {
    cancel();
    engine?.setDucked(false);
    stopVoice = null;
    onEnd();
  };
  return true;
}

/** A line read on the device: the natural voice if downloaded, otherwise the device's own voice. */
function deviceLine(text: string, style: TrailerStyleId, finish: () => void): () => void {
  const voice = VOICE_FOR_STYLE[style];
  // A natural voice on this device reads trailers; otherwise the device voice (used only for the title).
  const natural = trailerNaturalVoice(currentSettings().narrationVoice);
  const cancel = speakSentence(
    text,
    {
      rate: voice.rate,
      pitch: voice.pitch,
      volume: 1,
      voiceName: natural ? `${NATURAL_PREFIX}${natural.id}` : "",
    },
    finish,
    finish,
  );
  return cancel;
}

/**
 * Recorded voice-over lines from the server (Workers AI, made once per line and kept), as
 * object URLs. A line the server does not have yet is null, and the device reads instead.
 */
const lines = new Map<string, Promise<string | null>>();
/** Books whose trailer has a recorded voice-over. */
const recorded = new Set<string>();
export function voiceLine(bookId: string, index: number): Promise<string | null> {
  const key = `${bookId}:${index}`;
  let line = lines.get(key);
  if (!line) {
    line = fetch(`/api/books/${encodeURIComponent(bookId)}/trailer/voice/${index}`)
      .then(async (r) => {
        if (!r.ok) return null;
        if (!recorded.has(bookId)) {
          recorded.add(bookId);
          listeners.forEach((n) => n());
        }
        return URL.createObjectURL(await r.blob());
      })
      .catch(() => null);
    lines.set(key, line);
  }
  return line;
}

/** Whether this book's trailer has a recorded voice-over (known after its first line loads). */
export function useRecordedVoice(bookId: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => recorded.has(bookId),
    () => false,
  );
}

/**
 * With a natural voice ready, every line of the trailer being watched is made as it starts,
 * the first ones first, so each line is heard the moment it is due.
 */
export function prepareTrailerLines(lines: string[], style: TrailerStyleId): void {
  const natural = trailerNaturalVoice(currentSettings().narrationVoice);
  if (!natural || !naturalReady(natural.id)) return;
  prepareAhead(`${NATURAL_PREFIX}${natural.id}`, lines, VOICE_FOR_STYLE[style].rate, "trailer");
}

/**
 * How the voice reads each kind of trailer: unhurried and a little low for dread and
 * mystery, warm for romance and wonder, brisker for adventure. Film trailers breathe.
 */
const VOICE_FOR_STYLE: Record<TrailerStyleId, { rate: number; pitch: number }> = {
  dread: { rate: 0.9, pitch: 0.84 },
  mystery: { rate: 0.92, pitch: 0.9 },
  romance: { rate: 0.9, pitch: 1 },
  wonder: { rate: 0.92, pitch: 1 },
  adventure: { rate: 1, pitch: 0.95 },
  classic: { rate: 0.92, pitch: 0.95 },
};

/** With the voice-over on, lines are given a little more room, and each waits for the voice. */
export const VOICE_PACE = 1.1;

/**
 * Trailers on the page. When the last one leaves (the reader opened a book, say), the engine
 * lets go of the audio device; the reader's choice to have sound on is kept for the visit.
 */
let mounted = 0;
export function trailerMounted(): () => void {
  mounted++;
  // A natural voice downloaded in the reader loads for trailers too, from the device, and
  // only when the trailer narrator is on.
  const natural = trailerNaturalVoice(currentSettings().narrationVoice);
  if (natural && currentVoice()) void prepareNaturalVoice(natural);
  return () => {
    mounted--;
    if (mounted === 0) {
      owner = null;
      stopVoice?.();
      engine?.stop();
    }
  };
}

/**
 * Whether trailers have a natural voice ready. With one, the narrator reads every line;
 * without, the device voice (which sounds robotic) only says the title and author.
 */
export function useTrailerNaturalVoice(): boolean {
  // Re-checked whenever the voice's state changes (downloaded, loaded, let go).
  useNaturalState();
  return typeof window !== "undefined" && trailerNaturalVoice(currentSettings().narrationVoice) !== null;
}

// The voice-over stops when the page is hidden; phones do not pause a voice reliably.
if (typeof document !== "undefined")
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") stopVoice?.();
  });

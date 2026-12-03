"use client";

import { useSyncExternalStore } from "react";
import { AmbientEngine } from "@/components/audio/AmbientEngine";
import { MUSIC, type Track } from "@/lib/audio/library";
import { pickTexture, type AtmosphereId } from "@/lib/scene/mapping";
import type { TrailerStyleId } from "@/lib/trailers/style";

/**
 * Sound for trailers: the opening scene's atmosphere (rain, wind, a fire) and music in the
 * trailer's genre. Off until the reader turns it
 * on with the speaker button (which is also what lets the browser play sound); then it stays
 * on for the visit and follows whichever trailer is on screen. One engine serves the whole
 * discovery page, so two trailers are never heard at once. It is separate from the reader's
 * sound, so muting trailers never mutes a book. It pauses when the page is hidden.
 */
const KEY = "braincandy:trailer-sound";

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
    return window.sessionStorage.getItem(KEY) === "on";
  } catch {
    return false;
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
    () => false,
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
    engine.setVolumes({ sounds: 0.6, music: 0.7 });
    void engine.start();
  } else engine.stop();
  listeners.forEach((n) => n());
}

/** The trailer on screen asks for its sound; a trailer that stops gives it back. */
export function playTrailerSound(bookId: string, scene: { atmosphere: AtmosphereId; style: TrailerStyleId }): void {
  if (!current()) return;
  engine ??= new AmbientEngine();
  // After a reload with sound on, the first tap anywhere on a trailer starts the device.
  void engine.start();
  owner = bookId;
  const track: Track | null = MUSIC.find((t) => t.id === MUSIC_FOR_STYLE[scene.style]) ?? null;
  engine.setTexture(pickTexture(EMPTY_STATE, scene.atmosphere));
  engine.setMusic(track);
}

export function stopTrailerSound(bookId: string): void {
  if (owner !== bookId || !engine) return;
  owner = null;
  engine.setTexture("none");
  engine.setMusic(null);
}

/**
 * Trailers on the page. When the last one leaves (the reader opened a book, say), the engine
 * lets go of the audio device; the reader's choice to have sound on is kept for the visit.
 */
let mounted = 0;
export function trailerMounted(): () => void {
  mounted++;
  return () => {
    mounted--;
    if (mounted === 0) {
      owner = null;
      engine?.stop();
    }
  };
}

"use client";

/**
 * BrainCandy's opening sting, "ta-dummm", as the Candy curtains part. It has its own player,
 * separate from the scene sound and music: turning scene sound off does not silence it. Only
 * the Opening sting switch at the bottom of Reading settings does (on by default). The file is
 * a recorded impact (see ASSETS.md), loaded ahead so it is never late.
 */
const FILE = "/audio/stings/tadum-bloom.mp3";
/** How long the sting rings: scene sound waits this long before coming in. */
export const STING_SECONDS = 2.8;

let audio: HTMLAudioElement | null = null;

/** Loads the sting so it can play the moment the curtains part. */
export function preloadOpeningSting(): void {
  if (typeof Audio === "undefined" || audio) return;
  audio = new Audio(FILE);
  audio.preload = "auto";
  audio.volume = 1;
}

/** Plays the sting. Resolves to whether it played (a browser may refuse before the first tap). */
export async function playOpeningSting(): Promise<boolean> {
  preloadOpeningSting();
  if (!audio) return false;
  try {
    audio.currentTime = 0;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

export function stopOpeningSting(): void {
  audio?.pause();
}

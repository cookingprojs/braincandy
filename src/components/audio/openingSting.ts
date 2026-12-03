"use client";

/**
 * BrainCandy's opening sting as the Candy curtains part. Each choice is a recorded CC0 sound
 * (see ASSETS.md), only trimmed, faded, and levelled. It has its own player, separate from
 * the scene sound and music: turning scene sound off does not silence it. Only the Opening
 * sting choice near the bottom of Reading settings does. Loaded ahead so it is never late.
 */
export const STINGS = [
  { id: "impact", label: "Big impact", file: "/audio/stings/impact.mp3" },
  { id: "timpani", label: "Timpani", file: "/audio/stings/timpani.mp3" },
  { id: "reveal", label: "Logo reveal", file: "/audio/stings/reveal.mp3" },
] as const;
export type StingId = (typeof STINGS)[number]["id"];
export const DEFAULT_STING: StingId = "impact";

/** How long the sting rings: scene sound waits this long before coming in. */
export const STING_SECONDS = 3.2;

const players = new Map<StingId, HTMLAudioElement>();

function player(id: StingId): HTMLAudioElement | null {
  if (typeof Audio === "undefined") return null;
  let audio = players.get(id);
  if (!audio) {
    const sting = STINGS.find((s) => s.id === id) ?? STINGS[0];
    audio = new Audio(sting.file);
    audio.preload = "auto";
    audio.volume = 1;
    players.set(id, audio);
  }
  return audio;
}

/** Loads the sting so it can play the moment the curtains part. */
export function preloadOpeningSting(id: StingId = DEFAULT_STING): void {
  player(id);
}

/** Plays the sting. Resolves to whether it played (a browser may refuse before the first tap). */
export async function playOpeningSting(id: StingId = DEFAULT_STING): Promise<boolean> {
  const audio = player(id);
  if (!audio) return false;
  players.forEach((other) => other !== audio && other.pause());
  try {
    audio.currentTime = 0;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

export function stopOpeningSting(): void {
  players.forEach((a) => a.pause());
}

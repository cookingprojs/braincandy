"use client";

import { currentSettings } from "@/lib/reading/settings";

/**
 * Feel the story: short vibrations on phones that have them (Android Chrome; iPhones do not
 * let web pages vibrate, so nothing happens there). Thunder rumbles after a lightning flash
 * in a heavy storm; a passage with knocking, a pounding heart, or a slam or crash gets its
 * own small pattern. Deterministic and explainable like the rest of the scene engine: the
 * words that chose a pattern are in `HAPTIC_WORDS`. Off with the Vibration switch in Reading
 * settings, never while the page is hidden, and at most one pattern every few seconds.
 */
export type Haptic = "thunder" | "knock" | "heartbeat" | "thud";

const PATTERNS: Record<Haptic, number[]> = {
  // A low roll: a long buzz that breaks up as it fades.
  thunder: [180, 60, 260, 80, 120, 120, 60],
  knock: [40, 140, 40, 140, 40],
  heartbeat: [60, 100, 90, 600, 60, 100, 90],
  thud: [120],
};

/** Words in a passage that call for each pattern, strongest first. */
export const HAPTIC_WORDS: Array<[Haptic, RegExp]> = [
  ["thunder", /\b(thunder(?:ed|ing|clap|bolt|s)?|lightning)\b/i],
  ["knock", /\b(knock(?:ed|ing|s)?|rapped|rapping|tapped at the (?:door|window))\b/i],
  [
    "heartbeat",
    /\b(heart (?:beat|pounded|pounding|thumped|raced|racing|throbbed)|heartbeat|pulse (?:raced|quickened))\b/i,
  ],
  ["thud", /\b(slam(?:med|s)?|crash(?:ed|ing)?|bang(?:ed)?|thud(?:ded)?|explo(?:sion|ded)|gunshot|shot rang)\b/i],
];

/** The pattern a passage calls for, and the word that chose it. */
export function hapticFor(text: string): { haptic: Haptic; word: string } | null {
  for (const [haptic, pattern] of HAPTIC_WORDS) {
    const m = pattern.exec(text);
    if (m) return { haptic, word: m[0].toLowerCase() };
  }
  return null;
}

export function hapticsSupported(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

const GAP_MS = 3000;
let last = 0;

/** Plays a pattern if the reader allows it and the page is in view. */
export function feel(haptic: Haptic): void {
  if (!hapticsSupported() || document.visibilityState !== "visible") return;
  if (!currentSettings().haptics) return;
  const now = Date.now();
  if (now - last < GAP_MS) return;
  last = now;
  try {
    navigator.vibrate(PATTERNS[haptic]);
  } catch {
    // Some browsers refuse before the first tap; the story goes on.
  }
}

/** For a passage or sentence: its pattern, if it has one. */
export function feelText(text: string): void {
  const hit = hapticFor(text);
  if (hit) feel(hit.haptic);
}

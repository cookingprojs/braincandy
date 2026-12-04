"use client";

import { useSyncExternalStore } from "react";
import { clampPace, PACE } from "./pace";

/**
 * Reading settings, kept in the browser. Every value is checked against its allowed range,
 * so a damaged or old saved entry can never break the reader.
 */
export type ReaderTheme = "dark" | "light" | "paper" | "contrast";
export type ReaderFont = "serif" | "sans";
export type ReaderWidth = "narrow" | "medium" | "wide";
/**
 * Scroll reads as one long column; page turns pages like a printed book; "perform" is Candy,
 * the theatrical page that shows the book on a stage (the id predates the name).
 */
export type ReaderLayout = "scroll" | "page" | "perform";

export interface ReaderSettings {
  /** Text size in pixels. */
  fontSize: number;
  font: ReaderFont;
  /** Line height as a multiple of the text size. */
  lineHeight: number;
  /** Space after each paragraph, in multiples of the text size. */
  paragraphSpacing: number;
  width: ReaderWidth;
  theme: ReaderTheme;
  /** True once the reader picked a theme; until then the default (paper) applies. */
  themeChosen: boolean;
  layout: ReaderLayout;
  /** Reading pace in words per minute, shared by follow-along, Perform, and narration. */
  pace: number;
  /** Perform mode: seconds of pause between passages. */
  passagePause: number;
  /** Perform mode layers. With both off, the passages appear on a plain stage. */
  performFigures: boolean;
  performScenery: boolean;
  /** Scene sound volume, 0 to 1. Whether sound is on is never saved. */
  soundVolume: number;
  /** Scene sound and music in the reader: on by default, and the reader's choice is remembered. */
  sceneSound: boolean;
  /** The "ta-dummm" as the Candy curtains part. On by default, separate from scene sound. */
  openingSting: boolean;
  /** Short vibrations for thunder, knocking, heartbeats (phones that have them). */
  haptics: boolean;
  /** The reader opens in full screen (from the first tap, as browsers require). */
  fullScreen: boolean;
  /** Background music volume, 0 to 1. */
  musicVolume: number;
  /** True once the reader set a sound or music volume; earlier saves get the new defaults. */
  volumesChosen: boolean;
  /** Candy: stage brightness, and what the left and right vertical swipes adjust. */
  candyBrightness: number;
  candyLeft: CandyLeftControl;
  candyRight: CandyRightControl;
  /** Narration: the chosen device voice ("" picks the best one), its volume, and whether Candy narrates. */
  narrationVoice: string;
  narrationVolume: number;
  /** How fast the voice reads, 1 being the voice's natural speed. Separate from the reading pace. */
  narrationRate: number;
  candyNarration: boolean;
  /** Books with studio narration read with it, unless the reader chose another narrator there. */
  studioNarrator: boolean;
  /** Translation target language code ("" means the reader's own language). */
  translateTo: string;
}

export type CandyLeftControl = "brightness" | "speed";
export type CandyRightControl = "music" | "sounds" | "narration";

export const LIMITS = {
  fontSize: { min: 15, max: 28, step: 1 },
  lineHeight: { min: 1.4, max: 2.2, step: 0.1 },
  paragraphSpacing: { min: 0.4, max: 2, step: 0.2 },
  passagePause: { min: 0, max: 6, step: 0.5 },
  soundVolume: { min: 0, max: 1, step: 0.05 },
  musicVolume: { min: 0, max: 1, step: 0.05 },
  candyBrightness: { min: 0.4, max: 1.2, step: 0.05 },
  narrationVolume: { min: 0, max: 1, step: 0.1 },
  narrationRate: { min: 0.5, max: 2, step: 0.1 },
} as const;

export const DEFAULT_SETTINGS: ReaderSettings = {
  fontSize: 19,
  font: "serif",
  lineHeight: 1.75,
  paragraphSpacing: 1,
  width: "medium",
  theme: "paper",
  themeChosen: false,
  layout: "scroll",
  pace: PACE.default,
  passagePause: 1.5,
  performFigures: true,
  performScenery: true,
  soundVolume: 0.05,
  sceneSound: true,
  openingSting: true,
  musicVolume: 0.1,
  volumesChosen: false,
  fullScreen: true,
  haptics: true,
  candyBrightness: 1,
  candyLeft: "brightness",
  candyRight: "music",
  narrationVoice: "",
  narrationVolume: 1,
  narrationRate: 1,
  candyNarration: false,
  studioNarrator: true,
  translateTo: "",
};

const THEMES: ReaderTheme[] = ["dark", "light", "paper", "contrast"];
const FONTS: ReaderFont[] = ["serif", "sans"];
const WIDTHS: ReaderWidth[] = ["narrow", "medium", "wide"];
const LAYOUTS: ReaderLayout[] = ["scroll", "page", "perform"];
const CANDY_LEFT: CandyLeftControl[] = ["brightness", "speed"];
const CANDY_RIGHT: CandyRightControl[] = ["music", "sounds", "narration"];
const KEY = "braincandy:reader-settings";

/** Narrator choices besides a device voice: no narrator, or the reader's own audiobook. */
export const NO_NARRATOR = "none";
export const AUDIOBOOK_NARRATOR = "audiobook";

function clampTo(value: unknown, limits: { min: number; max: number; step: number }, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const stepped = Math.round(value / limits.step) * limits.step;
  return Math.round(Math.min(limits.max, Math.max(limits.min, stepped)) * 100) / 100;
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function oneOf<T extends string>(value: unknown, options: T[], fallback: T): T {
  return options.find((o) => o === value) ?? fallback;
}

/** Turns any saved value into valid settings, filling gaps with the defaults. */
export function sanitizeSettings(value: unknown): ReaderSettings {
  const v = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  return {
    fontSize: clampTo(v.fontSize, LIMITS.fontSize, DEFAULT_SETTINGS.fontSize),
    font: oneOf(v.font, FONTS, DEFAULT_SETTINGS.font),
    lineHeight: clampTo(v.lineHeight, LIMITS.lineHeight, DEFAULT_SETTINGS.lineHeight),
    paragraphSpacing: clampTo(v.paragraphSpacing, LIMITS.paragraphSpacing, DEFAULT_SETTINGS.paragraphSpacing),
    width: oneOf(v.width, WIDTHS, DEFAULT_SETTINGS.width),
    // Settings saved before paper became the default keep it only if the reader chose it.
    theme: v.themeChosen === true ? oneOf(v.theme, THEMES, DEFAULT_SETTINGS.theme) : DEFAULT_SETTINGS.theme,
    themeChosen: v.themeChosen === true,
    layout: oneOf(v.layout, LAYOUTS, DEFAULT_SETTINGS.layout),
    pace: typeof v.pace === "number" ? clampPace(v.pace) : DEFAULT_SETTINGS.pace,
    passagePause: clampTo(v.passagePause, LIMITS.passagePause, DEFAULT_SETTINGS.passagePause),
    performFigures: flag(v.performFigures, DEFAULT_SETTINGS.performFigures),
    performScenery: flag(v.performScenery, DEFAULT_SETTINGS.performScenery),
    // Volumes saved before the quieter defaults keep only if the reader set them.
    soundVolume:
      v.volumesChosen === true
        ? clampTo(v.soundVolume, LIMITS.soundVolume, DEFAULT_SETTINGS.soundVolume)
        : DEFAULT_SETTINGS.soundVolume,
    sceneSound: flag(v.sceneSound, DEFAULT_SETTINGS.sceneSound),
    openingSting: flag(v.openingSting, DEFAULT_SETTINGS.openingSting),
    musicVolume:
      v.volumesChosen === true
        ? clampTo(v.musicVolume, LIMITS.musicVolume, DEFAULT_SETTINGS.musicVolume)
        : DEFAULT_SETTINGS.musicVolume,
    volumesChosen: v.volumesChosen === true,
    fullScreen: flag(v.fullScreen, DEFAULT_SETTINGS.fullScreen),
    haptics: flag(v.haptics, DEFAULT_SETTINGS.haptics),
    candyBrightness: clampTo(v.candyBrightness, LIMITS.candyBrightness, DEFAULT_SETTINGS.candyBrightness),
    candyLeft: oneOf(v.candyLeft, CANDY_LEFT, DEFAULT_SETTINGS.candyLeft),
    candyRight: oneOf(v.candyRight, CANDY_RIGHT, DEFAULT_SETTINGS.candyRight),
    narrationVoice: typeof v.narrationVoice === "string" ? v.narrationVoice.slice(0, 200) : "",
    narrationVolume: clampTo(v.narrationVolume, LIMITS.narrationVolume, DEFAULT_SETTINGS.narrationVolume),
    narrationRate: clampTo(v.narrationRate, LIMITS.narrationRate, DEFAULT_SETTINGS.narrationRate),
    candyNarration: flag(v.candyNarration, DEFAULT_SETTINGS.candyNarration),
    studioNarrator: flag(v.studioNarrator, DEFAULT_SETTINGS.studioNarrator),
    translateTo: typeof v.translateTo === "string" && /^[a-z]{2}$/.test(v.translateTo) ? v.translateTo : "",
  };
}

const listeners = new Set<() => void>();
let cache: { raw: string | null; value: ReaderSettings } = { raw: null, value: DEFAULT_SETTINGS };

function read(): ReaderSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw !== cache.raw) cache = { raw, value: sanitizeSettings(raw ? JSON.parse(raw) : {}) };
  } catch {
    cache = { raw: null, value: DEFAULT_SETTINGS };
  }
  return cache.value;
}

/** The settings now, for code outside React (the trailer voice). */
export function currentSettings(): ReaderSettings {
  return typeof window === "undefined" ? DEFAULT_SETTINGS : read();
}

export function updateSettings(change: Partial<ReaderSettings>): void {
  const chosen = "soundVolume" in change || "musicVolume" in change ? { volumesChosen: true } : {};
  const next = sanitizeSettings({ ...read(), ...change, ...chosen });
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be unavailable; the change then lasts for this visit only.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useReaderSettings(): ReaderSettings {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_SETTINGS);
}

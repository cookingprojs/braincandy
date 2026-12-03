import type { ItemId } from "@/lib/perform/items";
import type { PetId } from "@/lib/perform/pets";
import type { SceneState } from "./types";

export type AtmosphereId =
  | "none"
  | "rain"
  | "storm"
  | "snow"
  | "fog"
  | "forest"
  | "ocean"
  | "mountains"
  | "night"
  | "hearth"
  | "graveyard"
  | "church"
  | "street"
  | "castle"
  | "market";

export type TextureId = "none" | "rain" | "storm" | "wind" | "forest" | "ocean" | "night" | "hearth" | "room";

export type PerformanceAction =
  | "stand"
  | "walk"
  | "run"
  | "sit"
  | "fall"
  | "wait"
  | "talk"
  | "read"
  | "write"
  | "umbrella"
  | "mourn"
  | "stargaze"
  | "gather"
  | "warm"
  | "embrace"
  | "fight"
  | "sleep"
  | "sail"
  | "climb"
  | "kneel"
  | "gaze"
  | "dance"
  | "fly"
  | "cry"
  | "laugh"
  | "point"
  | "knock"
  | "eat"
  | "jump"
  | "hide"
  | "shiver";

/** How the figures feel, shown by face and body language (a bowed head, trembling, a bounce). */
export type Emotion = "neutral" | "joy" | "fear" | "sorrow" | "anger" | "love" | "wonder" | "calm";

/** The scene engine's mood signals, as emotions. */
export function emotionOf(mood: string | null): Emotion {
  switch (mood) {
    case "dread":
      return "fear";
    case "sorrow":
    case "joy":
    case "anger":
    case "love":
    case "wonder":
    case "calm":
      return mood;
    default:
      return "neutral";
  }
}

export type PerformanceFormat = "still" | "loop" | "short";

export type AccentId = "heart" | "bird" | "lantern" | "umbrella" | "flame" | "leaf" | "moon" | "candle";

export interface PerformanceSpec {
  action: PerformanceAction;
  figures: number;
  format: PerformanceFormat;
  accent: AccentId | null;
  /** Shown on faces and in posture. Absent means neutral. */
  emotion?: Emotion;
  /** Things the passage names that the figures have beside them (bread, a cup, a key). */
  items?: ItemId[];
  /** An animal the passage has (a dog, a cat), beside the cast. */
  pet?: PetId;
  /** Someone is leaving home: the lead walker carries a bundle on a stick, cartoon style. */
  bundle?: boolean;
}

export interface SceneOutputs {
  atmosphere: AtmosphereId;
  texture: TextureId;
  performance: PerformanceSpec | null;
}

export const ATMOSPHERES: AtmosphereId[] = [
  "rain",
  "storm",
  "snow",
  "fog",
  "forest",
  "ocean",
  "mountains",
  "night",
  "hearth",
  "graveyard",
  "church",
  "street",
  "castle",
  "market",
];

/** Places with a roof: things the passage names sit on a table, not the ground. */
export function isIndoors(atmosphere: AtmosphereId): boolean {
  return atmosphere === "hearth" || atmosphere === "none" || atmosphere === "church" || atmosphere === "castle";
}

/** Weather wins over place because it changes the look of the whole scene. */
export function pickAtmosphere(state: SceneState): AtmosphereId {
  if (state.weather === "storm") return "storm";
  if (state.weather === "rain") return "rain";
  if (state.weather === "snow") return "snow";
  if (state.weather === "fog") return "fog";
  switch (state.environment) {
    case "forest":
      return "forest";
    case "ocean":
      return "ocean";
    case "mountains":
      return "mountains";
    case "hearth":
      return "hearth";
    case "graveyard":
      return "graveyard";
    case "church":
      return "church";
    case "castle":
      return "castle";
    case "market":
      return "market";
    case "street":
      return "street";
  }
  if (state.time === "night") return "night";
  return "none";
}

export function pickTexture(state: SceneState, atmosphere: AtmosphereId): TextureId {
  switch (atmosphere) {
    case "rain":
      return "rain";
    case "storm":
      return "storm";
    case "snow":
    case "mountains":
    case "fog":
      return "wind";
    case "forest":
      return state.time === "night" ? "night" : "forest";
    case "ocean":
      return "ocean";
    case "hearth":
      return "hearth";
    case "night":
    case "graveyard":
      return "night";
    case "church":
    case "castle":
    case "market":
      return "room";
    case "street":
      return state.time === "night" ? "night" : "room";
  }
  if (state.weather === "wind") return "wind";
  if (state.environment === "indoors" || state.environment === "city") return "room";
  return "none";
}

function pickAccent(state: SceneState, atmosphere: AtmosphereId): AccentId | null {
  if (state.mood === "love") return "heart";
  if (atmosphere === "rain" || atmosphere === "storm") return "umbrella";
  if (atmosphere === "hearth") return "flame";
  if (atmosphere === "forest") return state.time === "night" ? "lantern" : "bird";
  if (atmosphere === "night" || atmosphere === "graveyard") return "moon";
  if (atmosphere === "church" || atmosphere === "castle") return "candle";
  if (atmosphere === "street") return "lantern";
  if (atmosphere === "market") return "bird";
  if (state.environment === "indoors") return "candle";
  if (state.weather === "wind") return "leaf";
  return null;
}

/**
 * Chooses the performance and its format by scene fit.
 * Still: reflective moments. Loop: ongoing activity. Short: sudden events.
 */
export function pickPerformance(state: SceneState, atmosphere: AtmosphereId): PerformanceSpec | null {
  const accent = pickAccent(state, atmosphere);
  const figures = state.cast;
  const raining = atmosphere === "rain" || atmosphere === "storm";

  switch (state.action) {
    case "fall":
      return { action: "fall", figures: 1, format: "short", accent };
    case "run":
      return { action: "run", figures: Math.min(figures, 3), format: "short", accent };
    case "walk":
      return raining
        ? { action: "umbrella", figures: Math.min(figures, 2), format: "loop", accent: "umbrella" }
        : { action: "walk", figures: Math.min(figures, 3), format: "loop", accent };
    case "sit":
      if (atmosphere === "hearth") return { action: "warm", figures, format: "loop", accent: "flame" };
      return { action: "sit", figures, format: "still", accent };
    case "wait":
      return { action: "wait", figures: 1, format: "loop", accent };
    case "read":
      return { action: "read", figures: 1, format: "still", accent: accent ?? "candle" };
    case "write":
      return { action: "write", figures: 1, format: "loop", accent: accent ?? "candle" };
    case "embrace":
      return { action: "embrace", figures: 2, format: "short", accent: "heart" };
    case "fight":
      return { action: "fight", figures: 2, format: "short", accent };
    case "sleep":
      return { action: "sleep", figures: 1, format: "loop", accent: accent ?? "moon" };
    case "sail":
      return { action: "sail", figures: Math.min(figures, 3), format: "loop", accent };
    case "climb":
      return { action: "climb", figures: Math.min(figures, 2), format: "loop", accent };
    case "kneel":
      return { action: "kneel", figures: 1, format: "still", accent: accent ?? "candle" };
    case "gaze":
      return { action: "gaze", figures: Math.min(figures, 2), format: "loop", accent };
    case "fly":
      return { action: "fly", figures: Math.min(figures, 2), format: "loop", accent };
    case "dance":
      return { action: "dance", figures: Math.max(2, Math.min(figures, 4)), format: "loop", accent };
    case "cry":
      return { action: "cry", figures: 1, format: "loop", accent };
    case "laugh":
      return { action: "laugh", figures: Math.min(Math.max(figures, 1), 3), format: "loop", accent };
    case "point":
      return { action: "point", figures: Math.min(Math.max(figures, 1), 2), format: "loop", accent };
    case "knock":
      return { action: "knock", figures: 1, format: "loop", accent };
    case "eat":
      return { action: "eat", figures: Math.min(Math.max(figures, 1), 3), format: "loop", accent: accent ?? "candle" };
    case "jump":
      return { action: "jump", figures: Math.min(Math.max(figures, 1), 3), format: "short", accent };
    case "hide":
      return { action: "hide", figures: 1, format: "still", accent };
    case "shiver":
      return { action: "shiver", figures: Math.min(Math.max(figures, 1), 2), format: "loop", accent };
  }
  if (figures >= 4) return { action: "gather", figures, format: "loop", accent };
  if (figures >= 2) return { action: "talk", figures, format: "loop", accent };
  if (state.mood === "sorrow") return { action: "mourn", figures: 1, format: "still", accent };
  if (atmosphere === "night")
    return { action: "stargaze", figures: Math.max(1, figures), format: "still", accent: "moon" };
  if (raining) return { action: "umbrella", figures: 1, format: "loop", accent: "umbrella" };
  return null;
}

export function mapScene(state: SceneState): SceneOutputs {
  const atmosphere = pickAtmosphere(state);
  return {
    atmosphere,
    texture: pickTexture(state, atmosphere),
    performance: pickPerformance(state, atmosphere),
  };
}

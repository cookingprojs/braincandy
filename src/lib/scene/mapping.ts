import type { SceneState } from "./types";

export type AtmosphereId =
  "none" | "rain" | "storm" | "snow" | "fog" | "forest" | "ocean" | "mountains" | "night" | "hearth" | "graveyard";

export type TextureId = "none" | "rain" | "storm" | "wind" | "forest" | "ocean" | "night" | "hearth" | "room";

export type PerformanceAction =
  "walk" | "run" | "sit" | "fall" | "wait" | "talk" | "read" | "umbrella" | "mourn" | "stargaze" | "gather" | "warm";

export type PerformanceFormat = "still" | "loop" | "short";

export type AccentId = "heart" | "bird" | "lantern" | "umbrella" | "flame" | "leaf" | "moon" | "candle";

export interface PerformanceSpec {
  action: PerformanceAction;
  figures: number;
  format: PerformanceFormat;
  accent: AccentId | null;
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
];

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

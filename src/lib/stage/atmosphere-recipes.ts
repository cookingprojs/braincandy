import type { AtmosphereId } from "@/lib/scene/mapping";

/**
 * What each atmosphere is made of. The scene engine chooses an atmosphere; its recipe lists
 * the moving elements (rain, a rising moon, drifting mist) and how strong each one gets.
 * The renderer brings every element in slowly, so a scene emerges instead of cutting in.
 */
export type EffectId =
  "stars" | "moon" | "clouds" | "rain" | "snow" | "fog" | "lightning" | "waves" | "fireflies" | "embers" | "leaves";

/** Effect strength at full emergence. 1 is the normal amount; above 1 is heavier. */
export type Recipe = Partial<Record<EffectId, number>>;

export const RECIPES: Record<AtmosphereId, Recipe> = {
  none: { stars: 0.5, clouds: 0.3 },
  night: { stars: 1, moon: 1, clouds: 0.4 },
  rain: { rain: 1, clouds: 1, fog: 0.3 },
  storm: { rain: 1.6, lightning: 1, clouds: 1.2 },
  snow: { snow: 1, fog: 0.3, clouds: 0.5 },
  fog: { fog: 1, stars: 0.2 },
  forest: { fireflies: 1, leaves: 0.4, fog: 0.25 },
  ocean: { waves: 1, stars: 0.6, moon: 0.8 },
  mountains: { clouds: 0.8, fog: 0.45, stars: 0.5, snow: 0.25 },
  hearth: { embers: 1 },
  graveyard: { fog: 0.8, moon: 1, stars: 0.6 },
  church: { embers: 0.3, fog: 0.25 },
  street: { clouds: 0.5, stars: 0.3 },
  castle: { embers: 0.5 },
  market: { clouds: 0.4, leaves: 0.3 },
};

/** Seconds for an element to come in fully, and to fade out when the scene changes. */
export const EMERGE_SECONDS = 8;
export const FADE_SECONDS = 3;

/**
 * Moves an effect's current strength toward its target for one frame. Rising is slow
 * (emergence); falling is quicker so an old scene clears without lingering.
 */
export function stepLevel(current: number, target: number, dtSeconds: number): number {
  if (current < target) return Math.min(target, current + (dtSeconds / EMERGE_SECONDS) * Math.max(1, target));
  if (current > target) return Math.max(target, current - (dtSeconds / FADE_SECONDS) * Math.max(1, current));
  return current;
}

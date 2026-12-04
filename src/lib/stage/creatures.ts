import type { AtmosphereId } from "@/lib/scene/mapping";

/**
 * The creatures that haunt the stage: which ones, from the scene and the book, with the
 * reason. Pure and explainable, like the scene engine: no book or paragraph is named.
 *
 * - A dark book (ghost stories, gothic, horror) gets the setting's full cast.
 * - Any other book in the Kiroween look gets one creature, a light Halloween touch.
 * - A passage full of dread brings a ghost in, in a dark book.
 * - Kids' books have their own friendly picture-book animals, so none of these.
 */
export type StageCreature = "ghost" | "bat" | "spider" | "owl" | "crow" | "wolf" | "eyes" | "cat";

export interface CreatureCast {
  creatures: StageCreature[];
  reason: string;
}

const BY_SETTING: Partial<Record<AtmosphereId, { cast: StageCreature[]; why: string }>> = {
  graveyard: { cast: ["ghost", "ghost", "crow"], why: "graves: ghosts rise and a crow keeps watch" },
  night: { cast: ["bat", "bat", "owl"], why: "night: bats cross the sky and an owl watches" },
  fog: { cast: ["ghost", "eyes"], why: "fog: a ghost drifts and eyes glow in the mist" },
  forest: { cast: ["owl", "eyes"], why: "woods: an owl and eyes in the dark trees" },
  mountains: { cast: ["wolf", "bat"], why: "mountains: a wolf howls on the ridge" },
  snow: { cast: ["wolf"], why: "snow: a wolf howls" },
  castle: { cast: ["spider", "bat", "ghost"], why: "a castle: cobwebs, bats and a ghost in the hall" },
  church: { cast: ["spider", "bat"], why: "a church: a spider and a bat in the rafters" },
  hearth: { cast: ["spider", "cat"], why: "indoors: a spider in the corner and a black cat by the fire" },
  street: { cast: ["cat", "crow"], why: "a street: a black cat and a crow" },
  storm: { cast: ["crow", "bat"], why: "a storm: a crow and a bat blown about" },
  rain: { cast: ["crow"], why: "rain: a crow takes shelter" },
  ocean: { cast: ["ghost", "crow"], why: "the sea: a ghost over the waves" },
  market: { cast: ["cat"], why: "a market: a black cat" },
};

export function stageCreatures(
  atmosphere: AtmosphereId,
  book: { dark: boolean; kiroween: boolean; kids: boolean; dread?: boolean },
): CreatureCast {
  if (book.kids) return { creatures: [], reason: "a kids' book has its own picture-book animals" };
  if (!book.dark && !book.kiroween) return { creatures: [], reason: "neither a dark book nor the Kiroween look" };
  const setting = BY_SETTING[atmosphere] ?? BY_SETTING.night!;
  if (!book.dark) return { creatures: setting.cast.slice(0, 1), reason: `Kiroween look, one touch: ${setting.why}` };
  const creatures = [...setting.cast];
  if (book.dread && !creatures.includes("ghost")) creatures.push("ghost");
  return { creatures, reason: `dark book, ${setting.why}${book.dread ? "; dread in the passage" : ""}` };
}

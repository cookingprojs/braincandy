import { pickItems } from "./items";
import { pickPet } from "./pets";

/** Words for leaving home or setting off on a journey. */
const LEAVING =
  /\b(?:left (?:home|the house|the village|the town|for)|leaving home|set (?:off|out|forth)|departed|depart(?:ure)?|bade (?:\w+ )?farewell|bid (?:\w+ )?farewell|packed (?:up|his|her|their)|ran away|run away|went away|journeyed|took (?:his|her|their) leave|on (?:the|his|her|their) way)\b/i;
import { NEUTRAL_CHARACTER, type BookCharacter } from "@/lib/scene/character";
import { pickBy } from "@/lib/scene/seed";
import {
  emotionOf,
  pickAtmosphere,
  pickPerformance,
  type AtmosphereId,
  type PerformanceSpec,
} from "@/lib/scene/mapping";
import { dialogueSpeakers, scoreText, type SignalHit } from "@/lib/scene/scoring";
import type { SceneFrame, SceneReason, SceneState } from "@/lib/scene/types";

/**
 * Staging for one Perform passage: what the figures do and feel while it is on screen.
 *
 * The scene timeline carries the setting (place, weather, time), which changes slowly. The
 * performance follows the passage itself, so figures act out what the reader sees now: a
 * passage about writing a letter shows a figure writing, quoted dialogue shows two figures
 * talking, and grief shows a bowed head. When the passage names no action, the figures still
 * stand on stage and show the mood. Every choice records the words it came from.
 */
export interface Staging {
  performance: PerformanceSpec;
  atmosphere: AtmosphereId;
  reasons: SceneReason[];
}

const strongest = (hits: SignalHit[], category: SignalHit["category"]) =>
  hits.filter((h) => h.category === category).sort((a, b) => b.score - a.score)[0] ?? null;

const EMPTY_STATE: SceneState = { environment: null, weather: null, time: null, mood: null, action: null, cast: 1 };

/**
 * Quiet things a lone figure does where the passage names no action, by setting: someone
 * waits under a lamp in the rain, walks through the woods, sits by the fire. `seed` (the
 * passage) picks one, so a run of plain passages is not one figure standing still.
 */
const IDLE: Record<AtmosphereId, Array<PerformanceSpec["action"]>> = {
  none: ["stand", "walk", "wait", "gaze", "read"],
  night: ["stargaze", "walk", "wait", "gaze"],
  rain: ["umbrella", "wait", "walk"],
  storm: ["umbrella", "wait", "run"],
  snow: ["walk", "gaze", "wait"],
  fog: ["walk", "wait", "gaze"],
  forest: ["walk", "gaze", "sit"],
  ocean: ["gaze", "walk", "wait"],
  mountains: ["climb", "gaze", "walk"],
  hearth: ["warm", "read", "sit", "write"],
  graveyard: ["mourn", "stargaze", "kneel", "walk"],
  church: ["kneel", "sit", "wait", "gaze"],
  street: ["walk", "wait", "point", "knock"],
  castle: ["walk", "wait", "gaze", "point"],
  market: ["walk", "talk", "point", "eat"],
};

/** Default staging when the passage and scene name no action: the cast shows the mood. */
function moodPerformance(state: SceneState, atmosphere: AtmosphereId, seed: number): PerformanceSpec {
  const emotion = emotionOf(state.mood);
  if (state.cast >= 2)
    return { action: "talk", figures: Math.min(state.cast, 4), format: "loop", accent: null, emotion };
  if (emotion === "wonder") return { action: "gaze", figures: 1, format: "loop", accent: null, emotion };
  if (emotion === "sorrow") return { action: "mourn", figures: 1, format: "still", accent: null, emotion };
  if (atmosphere === "night" || atmosphere === "graveyard")
    if (seed % 3 === 0) return { action: "stargaze", figures: 1, format: "loop", accent: "moon", emotion };
  const action = pickBy(IDLE[atmosphere], seed);
  const accent =
    action === "umbrella"
      ? "umbrella"
      : action === "warm"
        ? "flame"
        : action === "read" || action === "write"
          ? "candle"
          : null;
  return { action, figures: 1, format: action === "sit" || action === "read" ? "still" : "loop", accent, emotion };
}

/** `seed` (the passage index, say) varies the quiet staging between passages; same seed, same staging. */
export function stagePassage(
  text: string,
  frame: SceneFrame | null,
  seed = 0,
  character: BookCharacter = NEUTRAL_CHARACTER,
): Staging {
  const hits = scoreText(text);
  const action = strongest(hits, "action");
  const mood = strongest(hits, "mood");
  const crowd = strongest(hits, "cast");
  const speakers = dialogueSpeakers(text);
  const base = frame?.state ?? EMPTY_STATE;

  // The setting: the scene's, unless this passage itself names a place or weather. A place
  // named here replaces the scene's weather too, unless the passage names weather more often.
  const place = strongest(hits, "environment");
  const weather = strongest(hits, "weather");
  let atmosphere: AtmosphereId = frame?.outputs.atmosphere ?? "none";
  // A book that talks to the reader stays in its calm room (see chapter-scenes.ts).
  if ((place || weather) && !character.expository) {
    atmosphere = pickAtmosphere({
      ...base,
      environment: place?.signal ?? base.environment,
      weather: weather && (!place || weather.score > place.score) ? weather.signal : place ? null : base.weather,
    });
  }

  const state: SceneState = {
    ...base,
    // Figures act what this passage says. When it names no action, they do a quiet thing
    // that fits the place, rather than repeating the last action the text named.
    action: action?.signal ?? null,
    mood:
      character.expository && (mood?.signal === "dread" || mood?.signal === "anger")
        ? "calm"
        : (mood?.signal ?? base.mood),
    cast: crowd ? 4 : speakers >= 2 ? 2 : Math.max(1, base.cast),
  };

  const reasons: SceneReason[] = [];
  if (place) reasons.push({ signal: place.signal, terms: place.terms, fromBlock: 0 });
  if (weather) reasons.push({ signal: weather.signal, terms: weather.terms, fromBlock: 0 });
  if (action) reasons.push({ signal: action.signal, terms: action.terms, fromBlock: 0 });
  if (mood) reasons.push({ signal: mood.signal, terms: mood.terms, fromBlock: 0 });
  if (crowd) reasons.push({ signal: crowd.signal, terms: crowd.terms, fromBlock: 0 });
  if (speakers >= 2) reasons.push({ signal: "dialogue", terms: ["quoted speech"], fromBlock: 0 });
  // Carried over from the scene: keep its reasons so every choice is still explained.
  for (const r of frame?.reasons ?? []) if (!reasons.some((x) => x.signal === r.signal)) reasons.push(r);

  const emotion = emotionOf(state.mood);
  const chosen = state.action ? pickPerformance(state, atmosphere) : null;
  const staged = chosen ? { ...chosen, emotion } : moodPerformance(state, atmosphere, seed);
  // The things the passage names, beside the cast; reading and writing already have theirs.
  const items = pickItems(text).filter(
    (h) => !((staged.action === "read" || staged.action === "write") && h.item === "letter"),
  );
  for (const h of items) reasons.push({ signal: `item:${h.item}`, terms: h.terms, fromBlock: 0 });
  const withItems = items.length ? { ...staged, items: items.map((h) => h.item) } : staged;
  // An animal the passage has comes along with the cast.
  const pet = pickPet(text);
  if (pet) reasons.push({ signal: `pet:${pet.pet}`, terms: pet.terms, fromBlock: 0 });
  const withPet = pet ? { ...withItems, pet: pet.pet } : withItems;
  // Setting off from home, cartoon style: the walker carries a bundle on a stick.
  const leaving = withPet.action === "walk" || withPet.action === "run" ? text.match(LEAVING) : null;
  if (leaving) reasons.push({ signal: "bundle", terms: [leaving[0].toLowerCase()], fromBlock: 0 });
  const performance = leaving ? { ...withPet, bundle: true } : withPet;
  return { performance, atmosphere, reasons };
}

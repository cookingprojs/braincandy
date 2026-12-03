import { NEUTRAL_CHARACTER, type BookCharacter } from "@/lib/scene/character";
import type { FoleyId } from "@/lib/audio/textures";
import type { PerformanceAction } from "@/lib/scene/mapping";
import { scoreText, type SignalHit } from "@/lib/scene/scoring";
import type { SceneFrame, SceneReason } from "@/lib/scene/types";
import { stagePassage, type Staging } from "./staging";

/**
 * The stage director for Perform mode. Staging decides what the figures do and feel; the
 * director decides how the moment is shot, using the whole stage like an old illustrated
 * cartoon: a fall drops from the top of the stage to the floor, a flight crosses the sky, a
 * journey enters at one corner and fades out at the other, a giant towers over the others,
 * and cartoon marks (speech bubbles, hearts, sweat drops, steam, sparkles, dust, smoke) make
 * the feeling readable at a glance. Every choice records the words it came from.
 */
export type Blocking = "floor" | "journey" | "sky" | "descent" | "ascent";
export type Vehicle = "carriage" | "horse" | "sledge" | "ship" | "train" | "balloon" | "plane";
export type Cue =
  "speech" | "hearts" | "sweat" | "steam" | "sparkles" | "exclaim" | "question" | "dust" | "smoke" | "speed" | "zzz";

export interface Shot extends Staging {
  blocking: Blocking;
  vehicle: Vehicle | null;
  /** Size of each figure relative to an ordinary one. */
  cast: number[];
  cues: Cue[];
  /** Which way a journey or flight crosses the stage. */
  heading: 1 | -1;
}

/** How much bigger a giant is, and how much smaller a child or a fairy. */
export const GIANT_SCALE = 2.1;
export const SMALL_SCALE = 0.6;

const VEHICLES = new Set<string>(["carriage", "horse", "sledge", "ship", "train", "balloon", "plane"]);
const AIRBORNE = new Set<Vehicle>(["balloon", "plane"]);
const DUSTY = new Set<Vehicle>(["carriage", "horse", "sledge"]);
const TRAVEL_ACTIONS = new Set<PerformanceAction>(["walk", "run", "umbrella"]);

const strongest = (hits: SignalHit[], category: SignalHit["category"]) =>
  hits.filter((h) => h.category === category).sort((a, b) => b.score - a.score)[0] ?? null;

const count = (text: string, mark: string) => text.split(mark).length - 1;

/**
 * Directs one passage.
 * @param seed the passage's position, so journeys alternate direction from one passage to the next.
 */
export function directShot(
  text: string,
  frame: SceneFrame | null,
  seed = 0,
  character: BookCharacter = NEUTRAL_CHARACTER,
): Shot {
  const staging = stagePassage(text, frame, seed, character);
  const hits = scoreText(text);
  const reasons: SceneReason[] = [...staging.reasons];
  const note = (hit: SignalHit | null) => {
    if (hit && !reasons.some((r) => r.signal === hit.signal))
      reasons.push({ signal: hit.signal, terms: hit.terms, fromBlock: 0 });
  };

  const performance = { ...staging.performance };
  const { action } = performance;

  // How they travel.
  const vehicleHit = strongest(hits, "vehicle");
  let vehicle: Vehicle | null = vehicleHit && VEHICLES.has(vehicleHit.signal) ? (vehicleHit.signal as Vehicle) : null;
  if (!vehicle && action === "sail") vehicle = "ship";
  note(vehicleHit);

  // Where on the stage the moment happens.
  const height = strongest(hits, "height");
  let blocking: Blocking = "floor";
  if (vehicle && AIRBORNE.has(vehicle)) blocking = "sky";
  else if (vehicle) blocking = "journey";
  else if (action === "fly") blocking = "sky";
  else if (action === "fall" && height) blocking = "descent";
  else if (action === "climb") blocking = "ascent";
  else if (TRAVEL_ACTIONS.has(action)) blocking = "journey";
  if (blocking === "descent" || (blocking === "ascent" && height)) note(height);

  // Who is on stage, and how big. A giant needs someone ordinary beside it to look giant.
  const size = strongest(hits, "size");
  let cast = Array.from({ length: Math.max(1, performance.figures) }, () => 1);
  if (size?.signal === "giant") {
    cast = cast.length === 1 ? [1, GIANT_SCALE] : cast.map((s, i) => (i === cast.length - 1 ? GIANT_SCALE : s));
    note(size);
  } else if (size?.signal === "small") {
    cast = cast.length === 1 ? [SMALL_SCALE] : cast.map((s, i) => (i === 0 ? s : SMALL_SCALE));
    note(size);
  }
  // A vehicle carries at most a few riders.
  if (vehicle) cast = cast.slice(0, vehicle === "horse" || vehicle === "plane" ? 1 : 3);
  performance.figures = cast.length;

  // Cartoon marks.
  const cues = new Set<Cue>();
  if (action === "talk" || action === "gather") cues.add("speech");
  // Sleep's "z" marks come with its set piece (the pillow), so they are not added here.
  switch (performance.emotion) {
    case "love":
      cues.add("hearts");
      break;
    case "fear":
      cues.add("sweat");
      break;
    case "anger":
      cues.add("steam");
      break;
    case "joy":
    case "wonder":
      cues.add("sparkles");
      break;
  }
  const surprise = hits.find((h) => h.signal === "surprise") ?? null;
  const confusion = hits.find((h) => h.signal === "confusion") ?? null;
  if (surprise || count(text, "!") > 0) {
    cues.add("exclaim");
    if (surprise) note(surprise);
    else reasons.push({ signal: "exclaim", terms: ["!"], fromBlock: 0 });
  }
  if (confusion || count(text, "?") >= 2) {
    cues.add("question");
    if (confusion) note(confusion);
    else reasons.push({ signal: "question", terms: ["?"], fromBlock: 0 });
  }
  if (action === "run" || (vehicle && DUSTY.has(vehicle)) || blocking === "descent") cues.add("dust");
  if (vehicle === "train" || vehicle === "plane") cues.add("smoke");
  if (action === "run" || action === "fly" || blocking === "descent" || vehicle === "plane") cues.add("speed");

  // A ship needs water under it; a passage that names no other place puts it at sea.
  const atmosphere =
    vehicle === "ship" && !hits.some((h) => h.category === "environment") ? "ocean" : staging.atmosphere;

  return {
    ...staging,
    atmosphere,
    performance,
    reasons,
    blocking,
    vehicle,
    cast,
    cues: [...cues],
    heading: seed % 2 === 0 ? 1 : -1,
  };
}

/** The sound of what happens in a shot, played softly over the scene's texture. */
export function foleyFor(shot: Shot): FoleyId | null {
  switch (shot.vehicle) {
    case "horse":
    case "carriage":
      return "hooves";
    case "train":
      return "train";
    case "sledge":
      return "sleigh";
    case "ship":
      return "ship";
  }
  if (shot.performance.action === "fly") return "wings";
  if (shot.performance.emotion === "fear") return "heartbeat";
  if (shot.blocking === "journey" && !shot.vehicle) return "steps";
  return null;
}

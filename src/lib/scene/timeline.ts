import type { Block } from "@/lib/content/types";
import { mapScene } from "./mapping";
import { dialogueSpeakers, scoreText, type SignalHit } from "./scoring";
import type { SceneFrame, SceneReason, SceneState } from "./types";

/** The categories the timeline follows. The director reads the others per passage. */
type TrackedCategory = "environment" | "weather" | "time" | "mood" | "action" | "cast";

interface Track {
  current: string | null;
  scores: Map<string, number>;
  evidence: Map<string, { terms: Set<string>; fromBlock: number; best: number }>;
}

/**
 * How much of a value's score is left after each block without new evidence. A place or
 * weather the text stops mentioning fades within about five to seven paragraphs.
 */
const DECAY: Record<TrackedCategory, number> = {
  environment: 0.78,
  weather: 0.72,
  time: 0.82,
  mood: 0.7,
  action: 0.4,
  cast: 0.5,
};
/** A challenger must beat the current value by this factor to replace it. */
const SWITCH_RATIO = 1.4;
/** One long description cannot build a scene that lingers: scores stop at this many thresholds. */
const MAX_SCORE_THRESHOLDS = 3;
/** Evidence for a value is forgotten once its score decays below this. */
const FORGET_BELOW = 0.05;
/** Minimum accumulated score before a value is used at all. */
const THRESHOLD: Record<TrackedCategory, number> = {
  environment: 1.2,
  weather: 1.2,
  time: 1,
  mood: 1,
  action: 0.9,
  cast: 0.9,
};

function newTrack(): Track {
  return { current: null, scores: new Map(), evidence: new Map() };
}

/**
 * Decays every score, then forgets values whose score has faded, so the reason shown for a
 * scene always comes from recent text and never from a passage read long ago.
 */
function decay(track: Track, category: TrackedCategory): void {
  for (const [key, value] of track.scores) {
    const next = value * DECAY[category];
    if (next < FORGET_BELOW) {
      track.scores.delete(key);
      track.evidence.delete(key);
      continue;
    }
    track.scores.set(key, next);
    const ev = track.evidence.get(key);
    if (ev) ev.best *= DECAY[category];
  }
}

function stepTrack(track: Track, category: TrackedCategory, hits: SignalHit[], blockIndex: number): void {
  decay(track, category);
  for (const hit of hits) {
    if (hit.category !== category) continue;
    track.scores.set(
      hit.signal,
      Math.min(THRESHOLD[category] * MAX_SCORE_THRESHOLDS, (track.scores.get(hit.signal) ?? 0) + hit.score),
    );
    const ev = track.evidence.get(hit.signal) ?? { terms: new Set<string>(), fromBlock: blockIndex, best: 0 };
    hit.terms.forEach((t) => ev.terms.add(t));
    if (hit.score >= ev.best) {
      ev.best = hit.score;
      ev.fromBlock = blockIndex;
    }
    if (ev.terms.size > 6) ev.terms = new Set([...ev.terms].slice(-6));
    track.evidence.set(hit.signal, ev);
  }

  let leader: string | null = null;
  let leaderScore = 0;
  for (const [key, value] of track.scores) {
    if (value > leaderScore) {
      leader = key;
      leaderScore = value;
    }
  }
  const currentScore = track.current ? (track.scores.get(track.current) ?? 0) : 0;
  // A value whose support has faded is let go, so the scene returns to neutral.
  if (track.current && currentScore < THRESHOLD[category] * 0.5) track.current = null;
  if (leader && leaderScore >= THRESHOLD[category]) {
    if (!track.current || (leader !== track.current && leaderScore > currentScore * SWITCH_RATIO)) {
      track.current = leader;
    }
  }
}

const CATEGORIES: TrackedCategory[] = ["environment", "weather", "time", "mood", "action"];

/** Number of blocks from the end of the previous chapter used to carry the scene across. */
export const LEAD_BLOCKS = 6;

/**
 * Builds the scene timeline for a chapter. Pure and deterministic: the same input always
 * produces the same frames. Every non-empty value carries a reason.
 *
 * @param lead the last blocks of the previous chapter. They prime the engine so a scene
 *             that continues across a chapter break does not disappear. No frames are
 *             produced for them.
 */
export function buildTimeline(blocks: Block[], lead: Block[] = []): SceneFrame[] {
  const tracks = new Map<TrackedCategory, Track>(CATEGORIES.map((c) => [c, newTrack()]));
  const castTrack = newTrack();
  const frames: SceneFrame[] = [];

  for (const block of lead.slice(-LEAD_BLOCKS)) {
    const hits = block.kind === "paragraph" ? scoreText(block.text) : [];
    for (const category of CATEGORIES) stepTrack(tracks.get(category)!, category, hits, -1);
    stepTrack(castTrack, "cast", hits, -1);
  }

  for (const block of blocks) {
    const hits = block.kind === "paragraph" ? scoreText(block.text) : [];
    for (const category of CATEGORIES) stepTrack(tracks.get(category)!, category, hits, block.index);
    stepTrack(castTrack, "cast", hits, block.index);

    const speakers = block.kind === "paragraph" ? dialogueSpeakers(block.text) : 0;
    const crowd = castTrack.current === "crowd";
    const cast = crowd ? 4 : Math.max(1, speakers);

    const state: SceneState = {
      environment: tracks.get("environment")!.current,
      weather: tracks.get("weather")!.current,
      time: tracks.get("time")!.current,
      mood: tracks.get("mood")!.current,
      action: tracks.get("action")!.current,
      cast,
    };

    const reasons: SceneReason[] = [];
    for (const category of CATEGORIES) {
      const track = tracks.get(category)!;
      if (!track.current) continue;
      const ev = track.evidence.get(track.current);
      if (ev) reasons.push({ signal: track.current, terms: [...ev.terms], fromBlock: ev.fromBlock });
    }
    if (crowd) {
      const ev = castTrack.evidence.get("crowd");
      if (ev) reasons.push({ signal: "crowd", terms: [...ev.terms], fromBlock: ev.fromBlock });
    } else if (speakers >= 2) {
      reasons.push({ signal: "dialogue", terms: ["quoted speech"], fromBlock: block.index });
    }

    frames.push({ blockIndex: block.index, state, outputs: mapScene(state), reasons });
  }
  return frames;
}

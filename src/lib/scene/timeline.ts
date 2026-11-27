import type { Block } from "@/lib/content/types";
import type { SignalCategory } from "./lexicon";
import { mapScene } from "./mapping";
import { dialogueSpeakers, scoreText, type SignalHit } from "./scoring";
import type { SceneFrame, SceneReason, SceneState } from "./types";

interface Track {
  current: string | null;
  scores: Map<string, number>;
  evidence: Map<string, { terms: Set<string>; fromBlock: number; best: number }>;
}

const DECAY: Record<SignalCategory, number> = {
  environment: 0.9,
  weather: 0.85,
  time: 0.9,
  mood: 0.7,
  action: 0.4,
  cast: 0.5,
};
/** A challenger must beat the current value by this factor to replace it. */
const SWITCH_RATIO = 1.4;
/** Minimum accumulated score before a value is used at all. */
const THRESHOLD: Record<SignalCategory, number> = {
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

function stepTrack(track: Track, category: SignalCategory, hits: SignalHit[], blockIndex: number): void {
  for (const [key, value] of track.scores) track.scores.set(key, value * DECAY[category]);
  for (const hit of hits) {
    if (hit.category !== category) continue;
    track.scores.set(hit.signal, (track.scores.get(hit.signal) ?? 0) + hit.score);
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
  if (track.current && currentScore < THRESHOLD[category] * 0.35) track.current = null;
  if (leader && leaderScore >= THRESHOLD[category]) {
    if (!track.current || (leader !== track.current && leaderScore > currentScore * SWITCH_RATIO)) {
      track.current = leader;
    }
  }
}

const CATEGORIES: SignalCategory[] = ["environment", "weather", "time", "mood", "action"];

/**
 * Builds the scene timeline for a chapter. Pure and deterministic: the same blocks always
 * produce the same frames. Every non-empty value carries a reason.
 */
export function buildTimeline(blocks: Block[]): SceneFrame[] {
  const tracks = new Map<SignalCategory, Track>(CATEGORIES.map((c) => [c, newTrack()]));
  const castTrack = newTrack();
  const frames: SceneFrame[] = [];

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

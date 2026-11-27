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

/** Default staging when the passage and scene name no action: the cast shows the mood. */
function moodPerformance(state: SceneState, atmosphere: AtmosphereId): PerformanceSpec {
  const emotion = emotionOf(state.mood);
  if (state.cast >= 2)
    return { action: "talk", figures: Math.min(state.cast, 4), format: "loop", accent: null, emotion };
  if (emotion === "wonder") return { action: "gaze", figures: 1, format: "loop", accent: null, emotion };
  if (emotion === "sorrow") return { action: "mourn", figures: 1, format: "still", accent: null, emotion };
  if (atmosphere === "night" || atmosphere === "graveyard")
    return { action: "stargaze", figures: 1, format: "loop", accent: "moon", emotion };
  return { action: "stand", figures: 1, format: "loop", accent: null, emotion };
}

export function stagePassage(text: string, frame: SceneFrame | null): Staging {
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
  if (place || weather) {
    atmosphere = pickAtmosphere({
      ...base,
      environment: place?.signal ?? base.environment,
      weather: weather && (!place || weather.score > place.score) ? weather.signal : place ? null : base.weather,
    });
  }

  const state: SceneState = {
    ...base,
    // What happens in this passage wins; the scene's ongoing action fills in otherwise.
    action: action?.signal ?? base.action,
    mood: mood?.signal ?? base.mood,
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
  const performance = chosen ? { ...chosen, emotion } : moodPerformance(state, atmosphere);
  return { performance, atmosphere, reasons };
}

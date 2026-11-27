import type { SceneOutputs } from "./mapping";

export interface SceneState {
  environment: string | null;
  weather: string | null;
  time: string | null;
  mood: string | null;
  action: string | null;
  /** Number of figures suggested by the text (dialogue, crowds). */
  cast: number;
}

export interface SceneReason {
  signal: string;
  terms: string[];
  /** Block index the strongest recent evidence came from, or -1 for the previous chapter. */
  fromBlock: number;
}

export interface SceneFrame {
  blockIndex: number;
  state: SceneState;
  outputs: SceneOutputs;
  reasons: SceneReason[];
}

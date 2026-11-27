import type { TextureId } from "@/lib/scene/mapping";

/**
 * Ambient and ASMR textures, described as data and synthesized in the browser with Web Audio.
 * Nothing is downloaded and there are no recordings to license: every sound is made from
 * filtered noise and simple tones. A texture is a few continuous beds (the steady sound of
 * rain or wind) plus occasional events (a drop on the glass, a crackle, a bird, a cricket).
 */
export type NoiseColor = "white" | "pink" | "brown";

export interface Bed {
  noise: NoiseColor;
  filter: { type: BiquadFilterType; frequency: number; q?: number };
  gain: number;
  /** Slow movement, so the sound breathes: waves swell, wind gusts. */
  lfo?: { target: "gain" | "frequency"; rate: number; depth: number };
}

export type EventKind =
  | "drop"
  | "crackle"
  | "chirp"
  | "cricket"
  | "thunder"
  | "creak"
  | "hoof"
  | "chug"
  | "whistle"
  | "bell"
  | "step"
  | "flap"
  | "heartbeat";

export interface SoundEvent {
  kind: EventKind;
  /** Seconds between events, chosen at random in this range. */
  every: [number, number];
  gain: number;
}

export interface TextureRecipe {
  beds: Bed[];
  events: SoundEvent[];
}

export const TEXTURES: Record<TextureId, TextureRecipe> = {
  none: { beds: [], events: [] },
  rain: {
    beds: [
      { noise: "pink", filter: { type: "bandpass", frequency: 2400, q: 0.5 }, gain: 0.35 },
      { noise: "brown", filter: { type: "lowpass", frequency: 500 }, gain: 0.12 },
    ],
    events: [{ kind: "drop", every: [0.05, 0.35], gain: 0.12 }],
  },
  storm: {
    beds: [
      { noise: "pink", filter: { type: "bandpass", frequency: 1800, q: 0.4 }, gain: 0.45 },
      {
        noise: "brown",
        filter: { type: "lowpass", frequency: 160 },
        gain: 0.35,
        lfo: { target: "gain", rate: 0.07, depth: 0.2 },
      },
    ],
    events: [
      { kind: "drop", every: [0.03, 0.2], gain: 0.14 },
      { kind: "thunder", every: [9, 20], gain: 0.6 },
    ],
  },
  wind: {
    beds: [
      {
        noise: "pink",
        filter: { type: "bandpass", frequency: 600, q: 1.2 },
        gain: 0.32,
        lfo: { target: "frequency", rate: 0.11, depth: 320 },
      },
      {
        noise: "brown",
        filter: { type: "lowpass", frequency: 300 },
        gain: 0.15,
        lfo: { target: "gain", rate: 0.05, depth: 0.1 },
      },
    ],
    events: [],
  },
  forest: {
    beds: [
      {
        noise: "pink",
        filter: { type: "bandpass", frequency: 900, q: 0.8 },
        gain: 0.1,
        lfo: { target: "gain", rate: 0.08, depth: 0.05 },
      },
    ],
    events: [{ kind: "chirp", every: [1.5, 5], gain: 0.12 }],
  },
  ocean: {
    beds: [
      {
        noise: "brown",
        filter: { type: "lowpass", frequency: 700 },
        gain: 0.45,
        lfo: { target: "gain", rate: 0.09, depth: 0.32 },
      },
      {
        noise: "pink",
        filter: { type: "highpass", frequency: 2500 },
        gain: 0.06,
        lfo: { target: "gain", rate: 0.09, depth: 0.05 },
      },
    ],
    events: [],
  },
  night: {
    beds: [{ noise: "brown", filter: { type: "lowpass", frequency: 250 }, gain: 0.08 }],
    events: [{ kind: "cricket", every: [0.8, 2.5], gain: 0.05 }],
  },
  hearth: {
    beds: [
      {
        noise: "brown",
        filter: { type: "lowpass", frequency: 420 },
        gain: 0.22,
        lfo: { target: "gain", rate: 0.3, depth: 0.06 },
      },
    ],
    events: [{ kind: "crackle", every: [0.08, 0.6], gain: 0.18 }],
  },
  room: {
    beds: [{ noise: "brown", filter: { type: "lowpass", frequency: 180 }, gain: 0.08 }],
    events: [{ kind: "creak", every: [12, 30], gain: 0.05 }],
  },
};

/**
 * Foley: the sounds of what the figures are doing in the current Perform shot, played softly
 * over the scene's texture. Hooves for a horse or carriage, the chug and whistle of a train,
 * sleigh bells, a ship's creak, footsteps, wings, a heartbeat for fear.
 */
export type FoleyId = "hooves" | "train" | "sleigh" | "ship" | "steps" | "wings" | "heartbeat";

export const FOLEY: Record<FoleyId, SoundEvent[]> = {
  hooves: [{ kind: "hoof", every: [0.32, 0.38], gain: 0.16 }],
  train: [
    { kind: "chug", every: [0.24, 0.26], gain: 0.14 },
    { kind: "whistle", every: [8, 16], gain: 0.08 },
  ],
  sleigh: [
    { kind: "bell", every: [0.18, 0.4], gain: 0.05 },
    { kind: "hoof", every: [0.3, 0.36], gain: 0.06 },
  ],
  ship: [{ kind: "creak", every: [3, 7], gain: 0.08 }],
  steps: [{ kind: "step", every: [0.5, 0.56], gain: 0.07 }],
  wings: [{ kind: "flap", every: [0.35, 0.5], gain: 0.07 }],
  heartbeat: [{ kind: "heartbeat", every: [0.85, 0.9], gain: 0.18 }],
};

/** Seconds for one texture to fade into the next. Long enough never to startle. */
export const CROSSFADE_SECONDS = 4;
/** Seconds for the sound to come up after the reader turns it on. */
export const FADE_IN_SECONDS = 3;

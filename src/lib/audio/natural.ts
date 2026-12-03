"use client";

import { useSyncExternalStore } from "react";

/**
 * Natural voices: Piper voices (MIT) trained on LibriVox audiobook narration, run on the
 * reader's device by `public/voice-worker.js`. A voice downloads once, only after the reader
 * agrees, and is kept by the browser for offline use. Pronunciation comes from the misaki
 * dictionaries (Apache-2.0); see `public/voice/g2p.js`. Everything is pinned to an exact
 * revision, so what runs never changes underneath us.
 */
export const NATURAL_PREFIX = "natural:";

const PIPER_REVISION = "670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05";
const MISAKI_REVISION = "fba1236595f2d2bf21d414ba6e57d25256afada3";
const ORT_VERSION = "1.31.1";
const ORT_URL = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/ort.wasm.min.mjs`;
const ORT_WASM = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;

export interface NaturalVoice {
  id: string;
  /** What the reader sees in the narrator list. */
  label: string;
  path: string;
  dialect: "us" | "gb";
  /** Download size, rounded, for the consent prompt (voice plus dictionaries). */
  megabytes: number;
}

export const NATURAL_VOICES: NaturalVoice[] = [
  {
    id: "kristin",
    label: "Woman, American",
    path: "en/en_US/kristin/medium/en_US-kristin-medium",
    dialect: "us",
    megabytes: 65,
  },
  {
    id: "norman",
    label: "Man, American",
    path: "en/en_US/norman/medium/en_US-norman-medium",
    dialect: "us",
    megabytes: 65,
  },
  {
    id: "cori",
    label: "Woman, British",
    path: "en/en_GB/cori/medium/en_GB-cori-medium",
    dialect: "gb",
    megabytes: 65,
  },
];

export function naturalVoiceFor(narrator: string): NaturalVoice | null {
  if (!narrator.startsWith(NATURAL_PREFIX)) return null;
  return NATURAL_VOICES.find((v) => v.id === narrator.slice(NATURAL_PREFIX.length)) ?? null;
}

export function naturalSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof Worker !== "undefined" &&
    typeof WebAssembly !== "undefined" &&
    typeof caches !== "undefined" &&
    (typeof AudioContext !== "undefined" || "webkitAudioContext" in window)
  );
}

// Which voices this device has downloaded.
const KEPT = "braincandy:natural-voices";
function keptVoices(): string[] {
  try {
    return JSON.parse(window.localStorage.getItem(KEPT) ?? "[]") as string[];
  } catch {
    return [];
  }
}
function keep(id: string) {
  try {
    window.localStorage.setItem(KEPT, JSON.stringify([...new Set([...keptVoices(), id])]));
  } catch {
    // Asked again on the next visit.
  }
}
export function naturalDownloaded(id: string): boolean {
  return typeof window !== "undefined" && keptVoices().includes(id);
}

export type NaturalState =
  | { kind: "idle" }
  | { kind: "loading"; voice: string; share: number }
  | { kind: "ready"; voice: string }
  | { kind: "failed"; voice: string };

let state: NaturalState = { kind: "idle" };
const listeners = new Set<() => void>();
function setState(next: NaturalState) {
  state = next;
  listeners.forEach((n) => n());
}
export function useNaturalState(): NaturalState {
  return useSyncExternalStore(
    (n) => {
      listeners.add(n);
      return () => listeners.delete(n);
    },
    () => state,
    () => state,
  );
}
/** The natural voice for trailers: the reader's narrator if it is natural and on this device, else any on this device. */
export function trailerNaturalVoice(narrator: string): NaturalVoice | null {
  const chosen = naturalVoiceFor(narrator);
  if (chosen && naturalDownloaded(chosen.id)) return chosen;
  return NATURAL_VOICES.find((v) => naturalDownloaded(v.id)) ?? null;
}

export function naturalReady(id: string): boolean {
  return state.kind === "ready" && state.voice === id;
}

let worker: Worker | null = null;
let loading: Promise<boolean> | null = null;
let loadingVoice = "";

/** Loads a voice (downloading it the first time, after the reader agreed). Resolves when ready. */
export function prepareNaturalVoice(voice: NaturalVoice): Promise<boolean> {
  if (naturalReady(voice.id)) return Promise.resolve(true);
  if (loading && loadingVoice === voice.id) return loading;
  worker?.terminate();
  worker = new Worker("/voice-worker.js", { type: "module" });
  loadingVoice = voice.id;
  setState({ kind: "loading", voice: voice.id, share: 0 });
  const base = `https://huggingface.co/rhasspy/piper-voices/resolve/${PIPER_REVISION}/${voice.path}`;
  const dictionaries = ["gold", "silver"].map(
    (d) => `https://cdn.jsdelivr.net/gh/hexgrad/misaki@${MISAKI_REVISION}/misaki/data/${voice.dialect}_${d}.json`,
  );
  const w = worker;
  loading = new Promise<boolean>((resolve) => {
    w.onmessage = (e: MessageEvent<{ type: string; loaded?: number; total?: number }>) => {
      const m = e.data;
      if (m.type === "progress" && m.total)
        setState({ kind: "loading", voice: voice.id, share: Math.min(0.99, (m.loaded ?? 0) / m.total) });
      if (m.type === "ready") {
        keep(voice.id);
        setState({ kind: "ready", voice: voice.id });
        w.onmessage = onAudio;
        resolve(true);
      }
      if (m.type === "failed") {
        setState({ kind: "failed", voice: voice.id });
        resolve(false);
      }
    };
    w.postMessage({
      type: "load",
      ortUrl: ORT_URL,
      wasmPaths: ORT_WASM,
      g2pUrl: "/voice/g2p.js",
      modelUrl: `${base}.onnx`,
      configUrl: `${base}.onnx.json`,
      dictionaryUrls: dictionaries,
      dialect: voice.dialect,
      totalBytes: voice.megabytes * 1_000_000,
    });
  }).finally(() => {
    loading = null;
  });
  return loading;
}

// Audio for sentences, by request id.
const waiting = new Map<number, (audio: { samples: Float32Array; rate: number } | null) => void>();
let nextId = 1;
function onAudio(e: MessageEvent<{ type: string; id: number; audio: Float32Array | null; sampleRate: number }>) {
  if (e.data.type !== "audio") return;
  const done = waiting.get(e.data.id);
  waiting.delete(e.data.id);
  done?.(e.data.audio ? { samples: e.data.audio, rate: e.data.sampleRate } : null);
}
type Audio = { samples: Float32Array; rate: number } | null;
/** Sentences already being made, so one prepared ahead is not made twice. A few are kept. */
const made = new Map<string, Promise<Audio>>();
const KEEP_MADE = 40;
function synthesize(text: string, speed: number): Promise<Audio> {
  if (!worker) return Promise.resolve(null);
  const key = `${speed}|${text}`;
  const known = made.get(key);
  if (known) return known;
  const id = nextId++;
  const audio = new Promise<Audio>((resolve) => {
    waiting.set(id, resolve);
    worker!.postMessage({ type: "speak", id, text, speed });
  });
  made.set(key, audio);
  if (made.size > KEEP_MADE) made.delete(made.keys().next().value!);
  return audio;
}

/**
 * Prepares sentences that come next (the next passage on the Candy stage) while the voice
 * reads the current ones, so the next passage starts without a pause.
 */
export function prepareAhead(voiceName: string, texts: string[], rate: number): void {
  const natural = naturalVoiceFor(voiceName);
  if (!natural || !naturalReady(natural.id)) return;
  for (const t of texts) void synthesize(t.replace(/_/g, ""), rate);
}

// One audio device for the voice, started by the reader's tap.
let context: AudioContext | null = null;
export function unlockNatural(): void {
  if (!naturalSupported()) return;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
}
if (typeof document !== "undefined") {
  // The voice pauses with the page and resumes after.
  // The voice falls silent the moment the page is hidden or left. Reading pauses with it
  // (see useFollowAlong and PerformView), so it never carries on in the background.
  document.addEventListener("visibilitychange", () => {
    if (context && document.visibilityState === "hidden") void context.suspend();
  });
  window.addEventListener("pagehide", () => void context?.suspend());
}

/** Sentences prepared ahead of the one being spoken, so there is no gap between them. */
const AHEAD = 4;

/**
 * Speaks sentences one after another with a natural voice that is ready. `onSentence(i)`
 * fires as sentence i starts, `onDone` after the last; `onBlocked` if the device will not
 * play sound before a tap. Returns a function that stops it.
 */
export function speakNatural(
  texts: string[],
  options: { rate: number; volume: number },
  onSentence: (index: number) => void,
  onDone: () => void,
  onBlocked?: () => void,
): () => void {
  let cancelled = false;
  let source: AudioBufferSourceNode | null = null;
  const pending: Array<Promise<{ samples: Float32Array; rate: number } | null>> = [];
  const request = (i: number) => {
    if (i < texts.length && !pending[i]) pending[i] = synthesize(texts[i]!.replace(/_/g, ""), options.rate);
  };
  const play = async (i: number) => {
    if (cancelled) return;
    if (i >= texts.length) return onDone();
    for (let k = i; k <= i + AHEAD; k++) request(k);
    const audio = await pending[i];
    if (cancelled) return;
    if (!audio || audio.samples.length === 0) return play(i + 1);
    if (!context) unlockNatural();
    const ctx = context!;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        // Handled below.
      }
      if (ctx.state === "suspended" && document.visibilityState === "visible") {
        cancelled = true;
        return onBlocked?.();
      }
    }
    const buffer = ctx.createBuffer(1, audio.samples.length, audio.rate);
    buffer.copyToChannel(audio.samples as Float32Array<ArrayBuffer>, 0);
    const gain = ctx.createGain();
    gain.gain.value = options.volume;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain).connect(ctx.destination);
    source.onended = () => {
      if (!cancelled) void play(i + 1);
    };
    onSentence(i);
    source.start();
  };
  void play(0);
  return () => {
    cancelled = true;
    if (source) {
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Already stopped.
      }
    }
  };
}

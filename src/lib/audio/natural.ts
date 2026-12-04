"use client";

import { prefetchStudio, studioBookOf } from "./studio";
import { useSyncExternalStore } from "react";
import { diagnose } from "@/lib/diagnostics";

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
function forget(id: string) {
  try {
    window.localStorage.setItem(KEPT, JSON.stringify(keptVoices().filter((v) => v !== id)));
  } catch {
    // Nothing kept.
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

/**
 * The voice runs in workers away from the page. Phones with enough cores get two, which
 * make sentences in parallel; the second loads from the device once the first is ready.
 */
interface Slot {
  worker: Worker;
  ready: boolean;
  busy: boolean;
}
let slots: Slot[] = [];
let loading: Promise<boolean> | null = null;
let loadingVoice = "";

const cores = () => (typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 2 : 2);
const isolated = () => typeof self !== "undefined" && self.crossOriginIsolated === true;
/** One worker using several cores where the page is isolated; otherwise two single-core workers. */
function workerCount(): number {
  return 1;
}
/** At most two cores, and only on phones with plenty, so the rest of the phone stays free. */
function threadCount(): number {
  return isolated() && cores() >= 6 ? 2 : 1;
}

function loadMessage(voice: NaturalVoice, deviceOnly: boolean) {
  const base = `https://huggingface.co/rhasspy/piper-voices/resolve/${PIPER_REVISION}/${voice.path}`;
  const dictionaries = ["gold", "silver"].map(
    (d) => `https://cdn.jsdelivr.net/gh/hexgrad/misaki@${MISAKI_REVISION}/misaki/data/${voice.dialect}_${d}.json`,
  );
  return {
    type: "load",
    ortUrl: ORT_URL,
    wasmPaths: ORT_WASM,
    g2pUrl: "/voice/g2p.js",
    modelUrl: `${base}.onnx`,
    configUrl: `${base}.onnx.json`,
    dictionaryUrls: dictionaries,
    dialect: voice.dialect,
    totalBytes: voice.megabytes * 1_000_000,
    threads: threadCount(),
    deviceOnly,
  };
}

function startSlot(
  voice: NaturalVoice,
  deviceOnly: boolean,
  onProgress?: (share: number) => void,
): Promise<Slot | null> {
  const slot: Slot = { worker: new Worker("/voice-worker.js", { type: "module" }), ready: false, busy: false };
  return new Promise((resolve) => {
    slot.worker.onmessage = (e: MessageEvent<{ type: string; loaded?: number; total?: number }>) => {
      const m = e.data;
      if (m.type === "progress" && m.total) onProgress?.(Math.min(0.99, (m.loaded ?? 0) / m.total));
      if (m.type === "ready") {
        slot.ready = true;
        slot.worker.onmessage = (event) => onAudio(slot, event);
        resolve(slot);
      }
      if (m.type === "failed") {
        slot.worker.terminate();
        // Only a voice the browser has cleared from the device is forgotten (asked again);
        // anything else is a passing failure, and the voice is tried again next time.
        if ((m as { reason?: string }).reason?.includes("not-on-device")) forget(voice.id);
        resolve(null);
      }
    };
    slot.worker.postMessage(loadMessage(voice, deviceOnly));
  });
}

/**
 * Loads a voice. `download` is true only from the reader's own tap on Download voice; every
 * other load uses the copy on the device and never fetches (if the browser cleared it, the
 * reader is asked again). Resolves when ready.
 */
export function prepareNaturalVoice(voice: NaturalVoice, download = false): Promise<boolean> {
  if (naturalReady(voice.id)) return Promise.resolve(true);
  if (loading && loadingVoice === voice.id) return loading;
  slots.forEach((s) => s.worker.terminate());
  slots = [];
  queue.length = 0;
  made.clear();
  loadingVoice = voice.id;
  setState({ kind: "loading", voice: voice.id, share: 0 });
  if (!download && !naturalDownloaded(voice.id)) {
    setState({ kind: "idle" });
    return Promise.resolve(false);
  }
  loading = startSlot(voice, !download, (share) => setState({ kind: "loading", voice: voice.id, share }))
    .then((first) => {
      if (!first || loadingVoice !== voice.id) {
        setState(download ? { kind: "failed", voice: voice.id } : { kind: "idle" });
        return false;
      }
      slots = [first];
      keep(voice.id);
      setState({ kind: "ready", voice: voice.id });
      // More hands for longer reading, from the copy now on the device.
      for (let i = 1; i < workerCount(); i++)
        void startSlot(voice, true).then((slot) => {
          if (!slot) return;
          if (loadingVoice !== voice.id) return slot.worker.terminate();
          slots.push(slot);
          dispatch();
        });
      return true;
    })
    .finally(() => {
      loading = null;
    });
  return loading;
}

type Audio = { samples: Float32Array; rate: number } | null;

/**
 * Pieces are made in order of need: what is about to be heard first, then what comes next,
 * then what is only being prepared. Work no one is waiting for any more is dropped.
 */
export const NOW = 0;
const NEXT = 1;
const LATER = 2;
interface Job {
  key: string;
  text: string;
  speed: number;
  priority: number;
  wanted: number;
  order: number;
  resolve: (audio: Audio) => void;
}
const queue: Job[] = [];
const running = new Map<number, Job>();
let nextId = 1;
let order = 0;

/** No voice work while the page is hidden: it waits until the reader comes back. */
const hidden = () => typeof document !== "undefined" && document.visibilityState === "hidden";

function dispatch() {
  if (hidden()) return;
  touch();
  for (const slot of slots) {
    if (!slot.ready || slot.busy || queue.length === 0) continue;
    queue.sort((a, b) => a.priority - b.priority || a.order - b.order);
    const job = queue.shift()!;
    const id = nextId++;
    running.set(id, job);
    slot.busy = true;
    (slot as Slot & { job?: number }).job = id;
    slot.worker.postMessage({ type: "speak", id, text: job.text, speed: job.speed });
  }
}

function onAudio(
  slot: Slot,
  e: MessageEvent<{ type: string; id: number; audio: Float32Array | null; sampleRate: number }>,
) {
  if (e.data.type !== "audio") return;
  // How fast this device makes speech: under 1 second per second keeps ahead of the reader.
  const timing = e.data as { ms?: number };
  if (e.data.audio && timing.ms)
    diagnose("voice-made", {
      ms: timing.ms,
      seconds: +(e.data.audio.length / e.data.sampleRate).toFixed(2),
      threads: threadCount(),
      workers: slots.length,
    });
  slot.busy = false;
  const job = running.get(e.data.id);
  running.delete(e.data.id);
  if (job) {
    job.resolve(e.data.audio ? { samples: e.data.audio, rate: e.data.sampleRate } : null);
    if (!e.data.audio) made.delete(job.key);
  }
  dispatch();
}

/**
 * After ten quiet minutes (nothing heard or being made), the voice lets go of its memory and
 * cores. It loads again from the device the next time it is needed.
 */
const IDLE_MS = 10 * 60_000;
let idleTimer: ReturnType<typeof setTimeout> | null = null;
function touch() {
  if (idleTimer) clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (queue.length || running.size || speaking > 0) return touch();
    slots.forEach((s) => s.worker.terminate());
    slots = [];
    made.clear();
    if (state.kind === "ready") setState({ kind: "idle" });
  }, IDLE_MS);
}
/** How many readings are playing now. */
let speaking = 0;

/** Pieces already made or being made, so one prepared ahead is not made twice. */
const made = new Map<string, { audio: Promise<Audio>; job: Job }>();
const KEEP_MADE = 60;

function synthesize(text: string, speed: number, priority: number): { audio: Promise<Audio>; job: Job } | null {
  if (slots.length === 0) return null;
  const key = `${speed}|${text}`;
  const known = made.get(key);
  if (known) {
    known.job.priority = Math.min(known.job.priority, priority);
    known.job.wanted++;
    dispatch();
    return known;
  }
  let resolve!: (a: Audio) => void;
  const audio = new Promise<Audio>((r) => (resolve = r));
  const job: Job = { key, text, speed, priority, wanted: 1, order: order++, resolve };
  const entry = { audio, job };
  made.set(key, entry);
  queue.push(job);
  if (made.size > KEEP_MADE) {
    const oldest = made.keys().next().value!;
    if (!queue.some((j) => j.key === oldest)) made.delete(oldest);
  }
  dispatch();
  return entry;
}

/** Someone no longer needs a piece: if no one does and it has not started, it is dropped. */
function release(job: Job) {
  job.wanted = Math.max(0, job.wanted - 1);
  if (job.wanted > 0) return;
  const at = queue.indexOf(job);
  if (at >= 0) {
    queue.splice(at, 1);
    made.delete(job.key);
    job.resolve(null);
  }
}

/**
 * The voice reads whole sentences, so their phrasing stays natural; cutting at commas made
 * each piece sound like a sentence of its own. Only very long sentences are cut, at a
 * semicolon, colon, or dash where possible.
 */
const PIECE_MAX = 320;
const PIECE_MIN = 120;
export function piecesOf(text: string): string[] {
  const clean = text.replace(/_/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= PIECE_MAX) return clean ? [clean] : [];
  const parts = clean.split(/(?<=[;:—])\s+|(?<=[.!?]["”’']?)\s+/);
  const pieces: string[] = [];
  for (const part of parts) {
    const last = pieces.at(-1);
    if (last !== undefined && (last.length < PIECE_MIN || last.length + part.length + 1 <= PIECE_MIN * 2))
      pieces[pieces.length - 1] = `${last} ${part}`;
    else pieces.push(part);
  }
  // Very long clauses are cut between words.
  return pieces.flatMap((p) => {
    if (p.length <= PIECE_MAX * 1.6) return [p];
    const words = p.split(" ");
    const out: string[] = [];
    let cur = "";
    for (const w of words) {
      if (cur && cur.length + w.length + 1 > PIECE_MAX) {
        out.push(cur);
        cur = w;
      } else cur = cur ? `${cur} ${w}` : w;
    }
    if (cur) out.push(cur);
    return out;
  });
}

/**
 * Prepares sentences that come next (a trailer's lines, the next passage, where the reader
 * is) while nothing else needs the voice, so they start without a pause. A new request with
 * the same `tag` replaces the older one's unstarted work.
 */
const tagged = new Map<string, Job[]>();
export function prepareAhead(voiceName: string, texts: string[], rate: number, tag = ""): void {
  // Studio narration is recorded already: its clips are fetched ahead instead.
  const studio = studioBookOf(voiceName);
  if (studio) return prefetchStudio(studio, texts);
  const natural = naturalVoiceFor(voiceName);
  if (!natural || !naturalReady(natural.id)) return;
  if (tag) tagged.get(tag)?.forEach(release);
  const jobs: Job[] = [];
  for (const t of texts)
    for (const piece of piecesOf(t)) {
      const entry = synthesize(piece, rate, LATER);
      if (entry) jobs.push(entry.job);
    }
  if (tag) tagged.set(tag, jobs);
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
    if (document.visibilityState === "hidden") {
      if (context) void context.suspend();
      // Unstarted work waits; nothing new starts while the page is hidden.
      return;
    }
    dispatch();
  });
  window.addEventListener("pagehide", () => void context?.suspend());
}

/**
 * Pieces asked for ahead of the one being heard, so there is no gap between them: about a
 * page, made while the voice reads, nearest first.
 */
const AHEAD = 12;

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
  speaking++;
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    speaking--;
    touch();
  };
  // Every sentence's pieces, in order, each knowing its sentence.
  const pieces = texts.flatMap((t, sentence) => piecesOf(t).map((text, k) => ({ text, sentence, first: k === 0 })));
  const pending: Array<{ audio: Promise<Audio>; job: Job } | null> = [];
  const request = (i: number, priority: number) => {
    if (i >= pieces.length) return;
    if (pending[i] === undefined) pending[i] = synthesize(pieces[i]!.text, options.rate, priority);
    else if (pending[i]) pending[i]!.job.priority = Math.min(pending[i]!.job.priority, priority);
  };
  const play = async (i: number) => {
    if (cancelled) return;
    if (i >= pieces.length) {
      end();
      return onDone();
    }
    request(i, NOW);
    for (let k = i + 1; k <= i + AHEAD; k++) request(k, NEXT);
    dispatch();
    const audio = pending[i] ? await pending[i]!.audio : null;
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
    if (pieces[i]!.first) onSentence(pieces[i]!.sentence);
    source.start();
  };
  void play(0);
  return () => {
    cancelled = true;
    end();
    pending.forEach((p) => p && release(p.job));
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

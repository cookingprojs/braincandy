"use client";

import { diagnose } from "@/lib/diagnostics";
import { DEVICE_MODELS, TRANSFORMERS_URL, translationPieces } from "./device-models";

/**
 * Translation with a model on the reader's device, for browsers without a built-in
 * translator. One worker runs one language at a time. Paragraphs wait in a queue, and the
 * one closest to what the reader is looking at is always translated next, so the paragraph on
 * screen comes first and the ones just below are ready before the reader gets there.
 */

/** Languages whose model has finished downloading on this device. */
const DOWNLOADED_KEY = "braincandy:translation-models";

export function deviceTranslationSupported(): boolean {
  if (typeof window === "undefined" || typeof Worker === "undefined" || typeof WebAssembly === "undefined")
    return false;
  // Devices that report little memory would struggle with a 110 MB model.
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return memory === undefined || memory >= 3;
}

export function deviceModelDownloaded(target: string): boolean {
  try {
    return (JSON.parse(window.localStorage.getItem(DOWNLOADED_KEY) ?? "[]") as string[]).includes(target);
  } catch {
    return false;
  }
}

function markDownloaded(target: string) {
  try {
    const list = new Set(JSON.parse(window.localStorage.getItem(DOWNLOADED_KEY) ?? "[]") as string[]);
    list.add(target);
    window.localStorage.setItem(DOWNLOADED_KEY, JSON.stringify([...list]));
  } catch {
    // The model still works for this visit.
  }
}

interface Job {
  id: number;
  text: string;
  /** Smaller is sooner: how far the paragraph is from the reader's view. */
  priority: () => number;
  resolve: (text: string | null) => void;
}

interface Session {
  target: string;
  worker: Worker;
  ready: Promise<boolean>;
  queue: Job[];
  busy: Job | null;
  progress: Set<(share: number) => void>;
}

let session: Session | null = null;
let nextId = 1;

function dispatch(s: Session) {
  if (s.busy || s.queue.length === 0) return;
  let best = 0;
  let bestPriority = Infinity;
  s.queue.forEach((job, i) => {
    const p = job.priority();
    if (p < bestPriority) {
      bestPriority = p;
      best = i;
    }
  });
  const [job] = s.queue.splice(best, 1);
  s.busy = job!;
  s.worker.postMessage({ type: "translate", id: job!.id, pieces: translationPieces(job!.text) });
}

/** Starts (or reuses) the worker for `target` and loads its model. Resolves to whether it loaded. */
export function loadDeviceModel(target: string, onProgress?: (share: number) => void): Promise<boolean> {
  const model = DEVICE_MODELS.get(target);
  if (!model || !deviceTranslationSupported()) return Promise.resolve(false);
  if (session?.target === target) {
    if (onProgress) session.progress.add(onProgress);
    return session.ready;
  }
  if (session) {
    session.worker.terminate();
    session.queue.forEach((job) => job.resolve(null));
    session.busy?.resolve(null);
  }
  const worker = new Worker("/translate-worker.js", { type: "module" });
  const progress = new Set<(share: number) => void>(onProgress ? [onProgress] : []);
  const s: Session = { target, worker, ready: Promise.resolve(false), queue: [], busy: null, progress };
  s.ready = new Promise<boolean>((resolve) => {
    worker.onmessage = (event: MessageEvent) => {
      const message = event.data as
        | { type: "progress"; loaded: number; total: number }
        | { type: "ready" }
        | { type: "failed" }
        | { type: "result"; id: number; text: string | null };
      if (message.type === "progress") s.progress.forEach((report) => report(message.loaded / message.total));
      else if (message.type === "ready") {
        diagnose("translate-model-ready", { target });
        markDownloaded(target);
        s.progress.forEach((report) => report(1));
        resolve(true);
        dispatch(s);
      } else if (message.type === "failed") {
        diagnose("translate-model-failed", { target, reason: (message as { reason?: string }).reason ?? "" });
        resolve(false);
        if (session === s) session = null;
        worker.terminate();
      } else if (message.type === "result") {
        if (s.busy?.id === message.id) {
          s.busy.resolve(message.text);
          s.busy = null;
        }
        dispatch(s);
      }
    };
    worker.onerror = (e) => {
      diagnose("translate-worker-error", { target, message: e.message });
      resolve(false);
      if (session === s) session = null;
    };
  });
  worker.postMessage({ type: "load", url: TRANSFORMERS_URL, repo: model.repo, revision: model.revision });
  session = s;
  return s.ready;
}

/** Translates one paragraph on the device. Resolves to null when the model is not available. */
export async function deviceTranslate(text: string, target: string, priority: () => number): Promise<string | null> {
  if (!(await loadDeviceModel(target))) return null;
  const s = session;
  if (!s || s.target !== target) return null;
  return new Promise((resolve) => {
    s.queue.push({ id: nextId++, text, priority, resolve });
    dispatch(s);
  });
}

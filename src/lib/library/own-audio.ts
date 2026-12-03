"use client";

/**
 * An audiobook the reader attaches to one of their own books: the audio file they own,
 * stored on this device in IndexedDB (files can be hundreds of megabytes). Nothing is
 * uploaded. Where they stopped listening is remembered on the device.
 */
export interface OwnAudio {
  bookId: string;
  name: string;
  type: string;
  size: number;
  blob: Blob;
  addedAt: number;
}

const DB = "braincandy-audio";
const STORE = "audio";
const POSITION_KEY = (bookId: string) => `braincandy:audio-position:${bookId}`;
/** Formats browsers play; .m4b is the usual audiobook file (AAC in an MP4 container). */
export const AUDIO_ACCEPT = "audio/*,.mp3,.m4a,.m4b,.aac,.ogg,.opus,.wav,.flac";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "bookId" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = work(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function isAudioFile(file: File): boolean {
  return file.type.startsWith("audio/") || /\.(mp3|m4a|m4b|aac|ogg|opus|wav|flac)$/i.test(file.name);
}

export async function attachOwnAudio(bookId: string, file: File): Promise<OwnAudio> {
  // Ask the browser to keep large files even when the device runs low on space.
  void navigator.storage?.persist?.().catch(() => false);
  const audio: OwnAudio = {
    bookId,
    name: file.name,
    type: file.type || "audio/mp4",
    size: file.size,
    blob: file,
    addedAt: Date.now(),
  };
  await run("readwrite", (s) => s.put(audio));
  return audio;
}

export async function getOwnAudio(bookId: string): Promise<OwnAudio | null> {
  try {
    return ((await run("readonly", (s) => s.get(bookId))) as OwnAudio | undefined) ?? null;
  } catch {
    return null;
  }
}

export async function removeOwnAudio(bookId: string): Promise<void> {
  await run("readwrite", (s) => s.delete(bookId)).catch(() => undefined);
  try {
    window.localStorage.removeItem(POSITION_KEY(bookId));
  } catch {
    // Nothing to forget.
  }
}

export function savedPosition(bookId: string): number {
  try {
    return Number(window.localStorage.getItem(POSITION_KEY(bookId))) || 0;
  } catch {
    return 0;
  }
}

export function savePosition(bookId: string, seconds: number): void {
  try {
    window.localStorage.setItem(POSITION_KEY(bookId), String(Math.floor(seconds)));
  } catch {
    // Starts from the beginning next time.
  }
}

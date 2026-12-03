"use client";

import { HeadingDecor } from "@/components/brand/HeadingDecor";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Headphones, Music, Trash2, X } from "@/components/brand/icons";
import { formatBytes } from "@/lib/library/downloads";
import {
  attachOwnAudio,
  AUDIO_ACCEPT,
  getOwnAudio,
  isAudioFile,
  removeOwnAudio,
  savedPosition,
  savePosition,
  type OwnAudio,
} from "@/lib/library/own-audio";
import { getPlaylist, parsePlaylist, SERVICE_NAMES, setPlaylist, type Playlist } from "@/lib/reading/playlist";
import { closeSheet } from "./ReaderSheet";
import styles from "./BookAudio.module.css";

export type DockKind = "audiobook" | "playlist";

/** The reader's own audio for a book: an audiobook file (own books) and a playlist link (any book). */
export function useBookAudio(bookId: string, own: boolean) {
  const [audio, setAudio] = useState<OwnAudio | null>(null);
  const [playlist, setPlaylistState] = useState<Playlist | null>(null);
  useEffect(() => {
    let live = true;
    // Read on the device after the page has loaded; both may be empty.
    queueMicrotask(() => live && setPlaylistState(getPlaylist(bookId)));
    if (own) void getOwnAudio(bookId).then((a) => live && setAudio(a));
    return () => {
      live = false;
    };
  }, [bookId, own]);

  return {
    own,
    audio,
    playlist,
    attach: async (file: File): Promise<string | null> => {
      if (!isAudioFile(file)) return "Choose an audio file, for example MP3 or M4B.";
      try {
        setAudio(await attachOwnAudio(bookId, file));
        return null;
      } catch {
        return "The audiobook could not be saved on this device. Free up some space and try again.";
      }
    },
    removeAudio: async () => {
      await removeOwnAudio(bookId);
      setAudio(null);
    },
    savePlaylist: (input: string): string | null => {
      const parsed = parsePlaylist(input);
      if (!parsed) return "Paste a link that starts with https://";
      setPlaylist(bookId, parsed.url);
      setPlaylistState(parsed);
      return null;
    },
    removePlaylist: () => {
      setPlaylist(bookId, null);
      setPlaylistState(null);
    },
  };
}

type BookAudioState = ReturnType<typeof useBookAudio>;

/** The "Your audio" part of the reader's menu. */
export function BookAudioSection({ state, onOpen }: { state: BookAudioState; onOpen: (kind: DockKind) => void }) {
  const [link, setLink] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const file = useRef<HTMLInputElement | null>(null);

  return (
    <section aria-labelledby="audio-heading" className={styles.section}>
      <h3 id="audio-heading" className={styles.heading}>
        Your audio
        <HeadingDecor text="Your audio" />
      </h3>
      {state.own ? (
        state.audio ? (
          <div className={styles.row}>
            <button
              type="button"
              className={styles.button}
              onClick={(e) => {
                onOpen("audiobook");
                closeSheet(e.currentTarget);
              }}
            >
              <Headphones aria-hidden="true" size={18} />
              Listen to your audiobook
            </button>
            <span className={styles.note}>
              {state.audio.name}, {formatBytes(state.audio.size)}
            </span>
            <button
              type="button"
              className={styles.remove}
              onClick={() => void state.removeAudio()}
              aria-label="Remove the audiobook from this device"
            >
              <Trash2 aria-hidden="true" size={16} />
            </button>
          </div>
        ) : (
          <div className={styles.row}>
            <button type="button" className={styles.button} onClick={() => file.current?.click()}>
              <Headphones aria-hidden="true" size={18} />
              Add your audiobook
            </button>
            <span className={styles.note}>An audio file you own. It stays on this device.</span>
            <input
              ref={file}
              type="file"
              accept={AUDIO_ACCEPT}
              hidden
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                e.target.value = "";
                if (chosen) void state.attach(chosen).then(setMessage);
              }}
            />
          </div>
        )
      ) : null}

      {state.playlist ? (
        <div className={styles.row}>
          <button
            type="button"
            className={styles.button}
            onClick={(e) => {
              if (state.playlist?.embed) {
                onOpen("playlist");
                closeSheet(e.currentTarget);
              } else if (state.playlist) window.open(state.playlist.url, "_blank", "noopener,noreferrer");
            }}
          >
            <Music aria-hidden="true" size={18} />
            {state.playlist.embed ? "Play your playlist" : "Open your playlist"}
          </button>
          <span className={styles.note}>{SERVICE_NAMES[state.playlist.service]}</span>
          <button
            type="button"
            className={styles.remove}
            onClick={state.removePlaylist}
            aria-label="Remove the playlist link"
          >
            <Trash2 aria-hidden="true" size={16} />
          </button>
        </div>
      ) : (
        <form
          className={styles.form}
          onSubmit={(e) => {
            e.preventDefault();
            const error = state.savePlaylist(link);
            setMessage(error);
            if (!error) setLink("");
          }}
        >
          <label className={styles.label} htmlFor="playlist-link">
            Link a playlist for this book
          </label>
          <div className={styles.row}>
            <input
              id="playlist-link"
              className={styles.input}
              type="url"
              inputMode="url"
              placeholder="Spotify, Apple Music, YouTube, or any link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
            <button type="submit" className={styles.button} disabled={!link.trim()}>
              Save
            </button>
          </div>
        </form>
      )}
      {message ? (
        <p className={styles.message} role="alert">
          {message}
        </p>
      ) : null}
    </section>
  );
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];

/**
 * The player at the bottom of the reader for the reader's own audio: their audiobook, with
 * the place they stopped remembered, or their playlist in the service's own player. It keeps
 * playing while they read and turn pages.
 */
export function MediaDock({
  kind,
  bookId,
  state,
  onClose,
}: {
  kind: DockKind;
  bookId: string;
  state: BookAudioState;
  onClose: () => void;
}) {
  const blob = state.audio?.blob ?? null;
  const src = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(() => () => (src ? URL.revokeObjectURL(src) : undefined), [src]);
  const player = useRef<HTMLAudioElement | null>(null);
  const [speed, setSpeed] = useState(1);
  const lastSave = useRef(0);

  const restore = useCallback(() => {
    const el = player.current;
    const at = savedPosition(bookId);
    if (el && at > 0 && at < el.duration - 5) el.currentTime = at;
  }, [bookId]);

  const playlist = state.playlist;
  return (
    <aside className={styles.dock} aria-label={kind === "audiobook" ? "Your audiobook" : "Your playlist"}>
      {kind === "audiobook" && src ? (
        <div className={styles.audiobook}>
          <audio
            ref={player}
            className={styles.audio}
            src={src}
            controls
            autoPlay
            onLoadedMetadata={restore}
            onTimeUpdate={(e) => {
              const now = Date.now();
              if (now - lastSave.current > 4000) {
                lastSave.current = now;
                savePosition(bookId, e.currentTarget.currentTime);
              }
            }}
            onPause={(e) => savePosition(bookId, e.currentTarget.currentTime)}
          />
          <label className={styles.speed}>
            <span className="visually-hidden">Audiobook speed</span>
            <select
              value={speed}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSpeed(next);
                if (player.current) player.current.playbackRate = next;
              }}
            >
              {SPEEDS.map((s) => (
                <option key={s} value={s}>
                  {s}×
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      {kind === "playlist" && playlist?.embed ? (
        <iframe
          // Loads without cookies, so the page can stay cross-origin isolated (see next.config.ts).
          {...{ credentialless: "" }}
          className={styles.embed}
          src={playlist.embed}
          title={`Your playlist on ${SERVICE_NAMES[playlist.service]}`}
          height={playlist.height}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          loading="lazy"
        />
      ) : null}
      <button
        type="button"
        className={styles.close}
        onClick={() => {
          if (player.current) savePosition(bookId, player.current.currentTime);
          onClose();
        }}
        aria-label="Close the player"
      >
        <X aria-hidden="true" size={18} />
      </button>
    </aside>
  );
}

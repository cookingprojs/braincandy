"use client";

/**
 * A playlist the reader links to a book (Spotify, Apple Music, YouTube, SoundCloud, or any
 * link), stored on this device. Known services play inside the reader through their own
 * embedded players, loaded only when the reader opens it; any other link opens in a new tab.
 * BrainCandy works fully without any of them.
 */
export type PlaylistService = "spotify" | "apple" | "youtube" | "soundcloud" | "link";

export interface Playlist {
  url: string;
  service: PlaylistService;
  /** The service's embedded player, when it has one. */
  embed: string | null;
  /** Height of the embedded player in pixels. */
  height: number;
}

const KEY = "braincandy:playlists";

export const SERVICE_NAMES: Record<PlaylistService, string> = {
  spotify: "Spotify",
  apple: "Apple Music",
  youtube: "YouTube",
  soundcloud: "SoundCloud",
  link: "Your link",
};

/** Reads a link the reader pasted. Only https links are accepted. */
export function parsePlaylist(input: string): Playlist | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "");
  const href = url.toString();

  if (host === "open.spotify.com") {
    const match = url.pathname.match(
      /^\/(?:intl-[a-z-]+\/)?(playlist|album|track|show|episode|artist)\/([A-Za-z0-9]+)/,
    );
    if (match)
      return {
        url: href,
        service: "spotify",
        embed: `https://open.spotify.com/embed/${match[1]}/${match[2]}`,
        height: 152,
      };
    return { url: href, service: "spotify", embed: null, height: 0 };
  }
  if (host === "music.apple.com") {
    return {
      url: href,
      service: "apple",
      embed: `https://embed.music.apple.com${url.pathname}${url.search}`,
      height: 175,
    };
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com" || host === "youtu.be") {
    const list = url.searchParams.get("list");
    const video = host === "youtu.be" ? url.pathname.slice(1) : url.searchParams.get("v");
    if (list)
      return {
        url: href,
        service: "youtube",
        embed: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}`,
        height: 200,
      };
    if (video && /^[\w-]{6,20}$/.test(video))
      return { url: href, service: "youtube", embed: `https://www.youtube-nocookie.com/embed/${video}`, height: 200 };
    return { url: href, service: "youtube", embed: null, height: 0 };
  }
  if (host === "soundcloud.com") {
    return {
      url: href,
      service: "soundcloud",
      embed: `https://w.soundcloud.com/player/?url=${encodeURIComponent(href)}&visual=false`,
      height: 166,
    };
  }
  return { url: href, service: "link", embed: null, height: 0 };
}

function readAll(): Record<string, string> {
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as unknown;
    return typeof value === "object" && value !== null ? (value as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function getPlaylist(bookId: string): Playlist | null {
  const url = readAll()[bookId];
  return url ? parsePlaylist(url) : null;
}

export function setPlaylist(bookId: string, url: string | null): void {
  const all = readAll();
  if (url) all[bookId] = url;
  else delete all[bookId];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Lasts for this visit only.
  }
}

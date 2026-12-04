import type { TextureId } from "@/lib/scene/mapping";
import type { SceneFrame } from "@/lib/scene/types";
import type { FoleyId } from "./textures";

/**
 * The curated sound library: real recordings, all licensed for commercial use (CC0, or CC BY
 * with the credit in ASSETS.md), stored in `public/audio`. Each entry says how loud it sits
 * in the mix, so nothing is ever jarring. Recordings replace the synthesized textures; a
 * sound with no good recording stays silent rather than playing a poor imitation.
 */
export interface Recording {
  file: string;
  /** Level in the mix before the reader's volume, 0 to 1. */
  gain: number;
}

export const AMBIENCE: Record<TextureId, Recording | null> = {
  none: null,
  rain: { file: "/audio/ambience/rain.mp3", gain: 0.55 },
  storm: { file: "/audio/ambience/storm.mp3", gain: 0.6 },
  wind: { file: "/audio/ambience/wind.mp3", gain: 0.45 },
  forest: { file: "/audio/ambience/forest.mp3", gain: 0.45 },
  ocean: { file: "/audio/ambience/ocean.mp3", gain: 0.55 },
  night: { file: "/audio/ambience/night.mp3", gain: 0.35 },
  hearth: { file: "/audio/ambience/hearth.mp3", gain: 0.5 },
  room: { file: "/audio/ambience/room.mp3", gain: 0.25 },
};

/** Foley that loops while the shot lasts (hooves, a heartbeat), or repeats a short sound in rhythm (steps). */
export interface FoleyRecording extends Recording {
  mode: "loop" | "pulse";
  /** Seconds between pulses. */
  every?: number;
}

export const FOLEY_RECORDINGS: Partial<Record<FoleyId, FoleyRecording>> = {
  hooves: { file: "/audio/foley/hooves.mp3", gain: 0.35, mode: "loop" },
  heartbeat: { file: "/audio/foley/heartbeat.mp3", gain: 0.4, mode: "loop" },
  wings: { file: "/audio/foley/wings.mp3", gain: 0.3, mode: "loop" },
  steps: { file: "/audio/foley/step.mp3", gain: 0.3, mode: "pulse", every: 0.55 },
};

export type MusicMood = "dread" | "sorrow" | "wonder" | "love" | "joy" | "calm" | "mystery" | "snow" | "night";

export interface Track extends Recording {
  id: string;
  title: string;
  moods: MusicMood[];
}

/** Background music by Kevin MacLeod (incompetech.com), CC BY 4.0. Credits in ASSETS.md. */
export const MUSIC: Track[] = [
  {
    id: "ghost-story",
    title: "Ghost Story",
    file: "/audio/music/ghost-story.mp3",
    gain: 0.3,
    moods: ["dread", "night"],
  },
  {
    id: "gathering-darkness",
    title: "Gathering Darkness",
    file: "/audio/music/gathering-darkness.mp3",
    gain: 0.3,
    moods: ["dread"],
  },
  {
    id: "hidden-agenda",
    title: "Hidden Agenda",
    file: "/audio/music/hidden-agenda.mp3",
    gain: 0.3,
    moods: ["mystery"],
  },
  { id: "heartbreaking", title: "Heartbreaking", file: "/audio/music/heartbreaking.mp3", gain: 0.3, moods: ["sorrow"] },
  {
    id: "gymnopedie-no-1",
    title: "Gymnopedie No 1",
    file: "/audio/music/gymnopedie-no-1.mp3",
    gain: 0.3,
    moods: ["calm"],
  },
  { id: "dreamer", title: "Dreamer", file: "/audio/music/dreamer.mp3", gain: 0.3, moods: ["wonder"] },
  {
    id: "fireflies-and-stardust",
    title: "Fireflies and Stardust",
    file: "/audio/music/fireflies-and-stardust.mp3",
    gain: 0.3,
    moods: ["love", "wonder"],
  },
  {
    id: "celtic-impulse",
    title: "Celtic Impulse",
    file: "/audio/music/celtic-impulse.mp3",
    gain: 0.25,
    moods: ["joy"],
  },
  {
    id: "the-snow-queen",
    title: "The Snow Queen",
    file: "/audio/music/the-snow-queen.mp3",
    gain: 0.3,
    moods: ["snow"],
  },
  { id: "midnight-tale", title: "Midnight Tale", file: "/audio/music/midnight-tale.mp3", gain: 0.3, moods: ["night"] },
];

/**
 * The kids' set: playful pieces for children's books, so a picture-book stage never plays a
 * gothic score. Each mood has its child-sized match: spooky turns mischievous, sad turns gentle.
 * Kevin MacLeod (incompetech.com), CC BY 4.0. Credits in ASSETS.md.
 */
export const KIDS_MUSIC: Track[] = [
  {
    id: "kids-fluffing-a-duck",
    title: "Fluffing a Duck",
    file: "/audio/music/kids-fluffing-a-duck.mp3",
    gain: 0.25,
    moods: ["joy"],
  },
  {
    id: "kids-monkeys-spinning-monkeys",
    title: "Monkeys Spinning Monkeys",
    file: "/audio/music/kids-monkeys-spinning-monkeys.mp3",
    gain: 0.25,
    moods: ["joy", "wonder"],
  },
  {
    id: "kids-sneaky-snitch",
    title: "Sneaky Snitch",
    file: "/audio/music/kids-sneaky-snitch.mp3",
    gain: 0.25,
    moods: ["dread", "mystery", "night"],
  },
  {
    id: "kids-carefree",
    title: "Carefree",
    file: "/audio/music/kids-carefree.mp3",
    gain: 0.25,
    moods: ["calm", "wonder", "love", "snow"],
  },
  {
    id: "kids-wallpaper",
    title: "Wallpaper",
    file: "/audio/music/kids-wallpaper.mp3",
    gain: 0.25,
    moods: ["sorrow", "calm"],
  },
  {
    id: "kids-pixel-peeker-polka-faster",
    title: "Pixel Peeker Polka - faster",
    file: "/audio/music/kids-pixel-peeker-polka-faster.mp3",
    gain: 0.22,
    moods: ["joy", "mystery"],
  },
  {
    id: "kids-merry-go",
    title: "Merry Go",
    file: "/audio/music/kids-merry-go.mp3",
    gain: 0.25,
    moods: ["joy", "wonder", "snow"],
  },
  {
    id: "kids-run-amok",
    title: "Run Amok",
    file: "/audio/music/kids-run-amok.mp3",
    gain: 0.22,
    moods: ["dread", "night", "mystery"],
  },
];

/** What a chapter feels like overall: its most frequent mood and setting. */
export function chapterMood(frames: SceneFrame[]): MusicMood {
  const count = (pick: (f: SceneFrame) => string | null) => {
    const counts = new Map<string, number>();
    for (const f of frames) {
      const v = pick(f);
      if (v) counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? null;
  };
  const mood = count((f) => f.state.mood);
  const weather = count((f) => f.state.weather);
  const time = count((f) => f.state.time);
  const share = (entry: [string, number] | null) => (entry ? entry[1] / Math.max(1, frames.length) : 0);
  // A strong mood leads; otherwise the setting picks the music.
  if (mood && share(mood) >= 0.25) {
    if (mood[0] === "dread") return "dread";
    if (mood[0] === "sorrow" || mood[0] === "joy" || mood[0] === "love" || mood[0] === "wonder" || mood[0] === "calm")
      return mood[0];
    if (mood[0] === "anger") return "dread";
  }
  if (weather?.[0] === "snow" && share(weather) >= 0.2) return "snow";
  if (time?.[0] === "night" && share(time) >= 0.2) return "night";
  return mood?.[0] === "dread" ? "dread" : "mystery";
}

/**
 * The track for a chapter. Chapters with the same mood take turns between the matching
 * tracks, so a long book does not repeat one piece every chapter.
 */
export function pickMusic(mood: MusicMood, chapterIndex: number, kids = false): Track {
  const set = kids ? KIDS_MUSIC : MUSIC;
  const matching = set.filter((t) => t.moods.includes(mood));
  const pool = matching.length ? matching : set;
  return pool[chapterIndex % pool.length]!;
}

import { NEUTRAL_CHARACTER, type BookCharacter } from "@/lib/scene/character";
import type { Block } from "@/lib/content/types";
import type { SceneFrame } from "@/lib/scene/types";
import { chapterMood, type MusicMood } from "./library";

/**
 * The score of a chapter: where the music changes, where it falls silent, and where a short
 * emotional cue marks a turn. Pure and explainable, like the scene engine it reads:
 *
 * - The music follows the mood of the passage, read over a window of blocks, not one track
 *   for the whole chapter. A change must last a while before the music follows, so it never
 *   flickers.
 * - Scene breaks and headings are deliberate silences: the music fades out and returns with
 *   the next scene. Silences are spaced out, so a journal's many entries do not chop it up.
 * - Where the mood turns, a cue marks it: tension (into dread), intimacy (love), revelation
 *   (wonder), or reflection (sorrow or calm).
 */
export type Cue = "tension" | "intimacy" | "revelation" | "reflection";

export interface ScoreSegment {
  /** First and last block of the segment, inclusive. */
  from: number;
  to: number;
  /** The music's mood, or null for a deliberate silence. */
  mood: MusicMood | null;
  /** The cue that marks the start of this segment, if its mood is a turn. */
  cue: Cue | null;
}

/** Blocks read together to judge a passage's mood. */
const WINDOW = 8;
/** A mood must hold this many blocks before the music changes to it. */
const MIN_SEGMENT = 10;
/** Blocks of silence at a scene break: the break itself and the first paragraph after it. */
const SILENCE_BLOCKS = 2;
/**
 * At least this many blocks of music between two silences. Journals and letters have a
 * heading every few paragraphs; the music should not keep stopping for them.
 */
const MIN_MUSIC_BETWEEN_SILENCES = 12;

const CUES: Partial<Record<MusicMood, Cue>> = {
  dread: "tension",
  love: "intimacy",
  wonder: "revelation",
  sorrow: "reflection",
  calm: "reflection",
};

function windowMood(frames: SceneFrame[], at: number): MusicMood {
  return chapterMood(frames.slice(Math.max(0, at - WINDOW / 2), at + WINDOW / 2));
}

/**
 * Fits a passage's music to the book. "mystery" is the score's fallback when a passage names
 * no mood, so only dark books keep it; others get calm music. A book that talks to the
 * reader never gets the dark or night scores.
 */
function fitToBook(mood: MusicMood, character: BookCharacter): MusicMood {
  if (character.expository) return mood === "joy" || mood === "wonder" || mood === "love" ? mood : "calm";
  if (!character.dark && mood === "mystery") return "calm";
  return mood;
}

export function scoreChapter(
  frames: SceneFrame[],
  blocks: Block[],
  character: BookCharacter = NEUTRAL_CHARACTER,
): ScoreSegment[] {
  if (blocks.length === 0) return [];
  const overall = fitToBook(chapterMood(frames), character);

  // 1. The mood of each block, then runs of the same mood.
  const moods = blocks.map((_, i) => (frames.length ? fitToBook(windowMood(frames, i), character) : overall));
  const runs: Array<{ from: number; to: number; mood: MusicMood }> = [];
  moods.forEach((mood, i) => {
    const last = runs.at(-1);
    if (last && last.mood === mood) last.to = i;
    else runs.push({ from: i, to: i, mood });
  });

  // 2. Short runs join the run before them, so the music never changes for a moment.
  const steady: typeof runs = [];
  for (const run of runs) {
    const last = steady.at(-1);
    if (last && (run.to - run.from + 1 < MIN_SEGMENT || last.mood === run.mood)) last.to = run.to;
    else steady.push({ ...run });
  }
  // A short first run takes the mood of what follows.
  if (steady.length > 1 && steady[0]!.to - steady[0]!.from + 1 < MIN_SEGMENT) {
    steady[1]!.from = steady[0]!.from;
    steady.shift();
  }

  // 3. Silences at breaks and headings cut into the music.
  const silent = new Set<number>();
  let lastSilence = -Infinity;
  blocks.forEach((block, i) => {
    if (block.kind !== "heading" && block.kind !== "break") return;
    // The chapter's opening heading is always a silence; later ones only when spaced out.
    if (i > 1 && i - lastSilence < MIN_MUSIC_BETWEEN_SILENCES) return;
    const length = block.kind === "break" ? SILENCE_BLOCKS : 1;
    for (let k = 0; k < length; k++) silent.add(i + k);
    lastSilence = i + length - 1;
  });

  const segments: ScoreSegment[] = [];
  let previousMood: MusicMood | null = null;
  for (const run of steady) {
    for (let i = run.from; i <= run.to; i++) {
      const mood = silent.has(i) ? null : run.mood;
      const last = segments.at(-1);
      if (last && last.mood === mood) {
        last.to = i;
        continue;
      }
      // A cue marks a real turn in mood, not the music coming back after a silence.
      const cue = mood && previousMood && mood !== previousMood ? (CUES[mood] ?? null) : null;
      segments.push({ from: i, to: i, mood, cue });
      if (mood) previousMood = mood;
    }
  }
  return segments;
}

/** The score segment at a block, or null when the block is past the chapter. */
export function segmentAt(segments: ScoreSegment[], block: number): ScoreSegment | null {
  return segments.find((s) => block >= s.from && block <= s.to) ?? null;
}

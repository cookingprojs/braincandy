import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { buildTimeline } from "@/lib/scene/timeline";
import { AMBIENCE, chapterMood, FOLEY_RECORDINGS, KIDS_MUSIC, MUSIC, pickMusic, type MusicMood } from "./library";

const publicFile = (path: string) => join(process.cwd(), "public", path);
const frames = (texts: string[]) => buildTimeline(texts.map((text, index) => ({ index, kind: "paragraph", text })));

describe("sound library", () => {
  it("has every listed recording on disk, at gentle levels", () => {
    const all = [...Object.values(AMBIENCE), ...Object.values(FOLEY_RECORDINGS), ...MUSIC, ...KIDS_MUSIC].filter(
      (r): r is NonNullable<typeof r> => r !== null && r !== undefined,
    );
    for (const r of all) {
      expect(existsSync(publicFile(r.file)), r.file).toBe(true);
      expect(r.gain).toBeLessThanOrEqual(0.6);
    }
  });

  it("chooses music from the chapter's mood and setting", () => {
    const dread = frames(
      Array.from({ length: 6 }, () => "Terror and dread filled him; he shuddered with horror and fear."),
    );
    expect(chapterMood(dread)).toBe("dread");
    const snowy = frames(Array.from({ length: 6 }, () => "Snow fell on the frozen ice; the snow lay deep."));
    expect(chapterMood(snowy)).toBe("snow");
    expect(chapterMood([])).toBe("mystery");
  });

  it("takes turns between matching tracks from chapter to chapter", () => {
    const a = pickMusic("dread", 0);
    const b = pickMusic("dread", 1);
    expect(a.moods).toContain("dread");
    expect(b.moods).toContain("dread");
    expect(a.id).not.toBe(b.id);
  });

  it("plays the kids' set for children's books, for every mood", () => {
    const moods: MusicMood[] = ["dread", "sorrow", "wonder", "love", "joy", "calm", "mystery", "snow", "night"];
    for (const mood of moods) {
      const track = pickMusic(mood, 0, true);
      expect(KIDS_MUSIC, mood).toContain(track);
      expect(track.moods, mood).toContain(mood);
    }
    expect(KIDS_MUSIC).not.toContain(pickMusic("dread", 0));
  });
});

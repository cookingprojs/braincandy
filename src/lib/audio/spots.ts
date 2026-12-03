/**
 * Spot sounds: a single recorded sound when the paragraph being read names it (a creaking
 * door, a knock, a church bell, a dog barking). One per paragraph, the first one named, and
 * never two within a few seconds, so they stay a surprise. Whole words only; the matched
 * word is the reason, like every scene output. Recordings are CC0 (see ASSETS.md).
 */
export type SpotId =
  | "creak"
  | "knock"
  | "bell"
  | "clock"
  | "dog"
  | "glass"
  | "owl"
  | "wolf"
  | "horse"
  | "crow"
  | "slam"
  | "cat"
  | "rooster";

export const SPOT_WORDS: Array<[SpotId, RegExp]> = [
  ["knock", /\b(knock(?:ed|ing|s)?|rapped at|rapping at)\b/i],
  ["slam", /\b(slam(?:med|s)?|door (?:closed|shut) behind)\b/i],
  ["creak", /\b(creak(?:ed|ing|s|y)?|door (?:opened|swung open|swung)|hinges?)\b/i],
  [
    "bell",
    /\b(church[- ]bells?|bells? (?:rang|tolled|tolling|pealed|chimed)|toll(?:ed|ing) (?:of )?the bell|tolled)\b/i,
  ],
  [
    "clock",
    /\b(clock (?:struck|strikes|chimed|striking)|struck (?:midnight|the hour|twelve|one|two|three|four|five|six|seven|eight|nine|ten|eleven))\b/i,
  ],
  ["glass", /\b(glass (?:broke|shattered|smashed)|shatter(?:ed|ing)|smashed the (?:window|glass)|broken glass)\b/i],
  ["dog", /\b(dogs? (?:barked|barking|bark)|barked|barking|hounds? (?:bayed|baying))\b/i],
  ["wolf", /\b(wol(?:f|ves) (?:howled|howling)|howl(?:ed|ing)? of (?:a |the )?wol(?:f|ves)|wolves)\b/i],
  ["owl", /\b(owls?|hoot(?:ed|ing)?)\b/i],
  ["crow", /\b(crows? (?:cawed|cawing)|caw(?:ed|ing)?|ravens? croaked)\b/i],
  ["horse", /\b(neigh(?:ed|ing)?|whinn(?:y|ied|ying))\b/i],
  ["cat", /\b(mew(?:ed|ing)?|miaow(?:ed)?|meow(?:ed)?|purr(?:ed|ing)?)\b/i],
  ["rooster", /\b(cock[- ]?crow|cockerel|rooster|crowing of the cock|cock crew)\b/i],
];

/** The sound a paragraph names first, and the word that chose it. */
export function pickSpot(text: string): { spot: SpotId; word: string } | null {
  let best: { spot: SpotId; word: string; at: number } | null = null;
  for (const [spot, pattern] of SPOT_WORDS) {
    const m = pattern.exec(text);
    if (m && (!best || m.index < best.at)) best = { spot, word: m[0].toLowerCase(), at: m.index };
  }
  return best ? { spot: best.spot, word: best.word } : null;
}

export const SPOT_FILES: Record<SpotId, string> = {
  creak: "/audio/spots/creak.mp3",
  knock: "/audio/spots/knock.mp3",
  bell: "/audio/spots/bell.mp3",
  clock: "/audio/spots/clock.mp3",
  dog: "/audio/spots/dog.mp3",
  glass: "/audio/spots/glass.mp3",
  owl: "/audio/spots/owl.mp3",
  wolf: "/audio/spots/wolf.mp3",
  horse: "/audio/spots/horse.mp3",
  crow: "/audio/spots/crow.mp3",
  slam: "/audio/spots/slam.mp3",
  cat: "/audio/spots/cat.mp3",
  rooster: "/audio/spots/rooster.mp3",
};

const LIGHT = /\b(drizzl\w*|sprinkl\w*|spitting|light rain|fine rain|soft rain|a few drops|drops of rain)\b/gi;
const STEADY = /\b(rain(?:ed|ing|s|y)?|showers?|wet)\b/gi;
const HEAVY =
  /\b(downpour|deluge|torrents?|pour(?:ed|ing)|lash(?:ed|ing)|pelt(?:ed|ing)|drench(?:ed|ing)|sheets of rain|storm(?:s|y)?|tempest)\b/gi;

/**
 * How hard it is raining in the paragraphs just read, so the rain builds and eases with the
 * text: 0.6 for a drizzle, 1 for rain, up to 1.4 for a downpour. Nearer paragraphs count more.
 */
export function rainStrength(recent: string[]): number {
  let score = 0;
  let weight = 0;
  recent.forEach((text, i) => {
    const near = (i + 1) / recent.length;
    const heavy = text.match(HEAVY)?.length ?? 0;
    const steady = text.match(STEADY)?.length ?? 0;
    const light = text.match(LIGHT)?.length ?? 0;
    const n = heavy + steady + light;
    if (!n) return;
    score += near * ((heavy * 1.4 + steady * 1 + light * 0.6) / n);
    weight += near;
  });
  return weight ? Math.round((score / weight) * 100) / 100 : 1;
}

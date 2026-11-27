/**
 * Scene lexicon. Each signal lists word stems and phrases with a weight.
 * Matching is whole-word and case-insensitive. A stem ending in "*" matches word prefixes.
 * To extend, follow `.kiro/skills/scene-rules/SKILL.md`.
 */
export type SignalCategory = "environment" | "weather" | "time" | "mood" | "action" | "cast";

export interface SignalDef {
  id: string;
  category: SignalCategory;
  terms: string[];
  weight: number;
  /** Regex sources for phrases that look like a match but are not (for example "rain fell"). */
  exclude?: string[];
}

export const SIGNALS: SignalDef[] = [
  // Environment
  {
    id: "forest",
    category: "environment",
    weight: 1,
    terms: [
      "forest*",
      "wood",
      "woods",
      "tree",
      "trees",
      "grove*",
      "thicket*",
      "leaves",
      "oak*",
      "pine*",
      "branch*",
      "glade*",
    ],
  },
  {
    id: "ocean",
    category: "environment",
    weight: 1,
    terms: [
      "sea",
      "seas",
      "ocean*",
      "wave*",
      "shore*",
      "ship*",
      "sail*",
      "tide*",
      "beach*",
      "harbour*",
      "harbor*",
      "deck",
    ],
  },
  {
    id: "mountains",
    category: "environment",
    weight: 1,
    terms: ["mountain*", "alps", "summit*", "peak*", "cliff*", "glacier*", "precipice*", "valley", "crag*"],
  },
  {
    id: "hearth",
    category: "environment",
    weight: 1.2,
    terms: ["fire", "fireplace", "hearth*", "fireside", "embers", "chimney*", "blaze", "logs"],
  },
  {
    id: "indoors",
    category: "environment",
    weight: 0.6,
    terms: [
      "room",
      "chamber*",
      "hall",
      "parlour*",
      "parlor*",
      "library",
      "study",
      "candle*",
      "staircase",
      "corridor*",
      "castle*",
      "house",
    ],
  },
  {
    id: "graveyard",
    category: "environment",
    weight: 1.3,
    terms: ["grave*", "tomb*", "churchyard*", "cemetery", "coffin*", "crypt*", "vault*", "sepulchre*"],
  },
  {
    id: "city",
    category: "environment",
    weight: 0.8,
    terms: ["street*", "city", "town", "london", "paris", "lamp-post*", "carriage*", "cab", "square"],
  },
  // Weather
  {
    id: "rain",
    category: "weather",
    weight: 1.4,
    terms: ["rain*", "drizzle*", "shower*", "downpour", "wet", "drenched", "umbrella*"],
  },
  { id: "storm", category: "weather", weight: 1.6, terms: ["storm*", "thunder*", "lightning", "tempest*", "gale*"] },
  {
    id: "snow",
    category: "weather",
    weight: 1.4,
    terms: ["snow*", "frost*", "ice", "icy", "frozen", "winter*", "sleet"],
  },
  { id: "fog", category: "weather", weight: 1.3, terms: ["fog*", "mist*", "haze", "vapour*", "vapor*"] },
  { id: "wind", category: "weather", weight: 1, terms: ["wind*", "breeze*", "gust*", "howl*", "blew", "blowing"] },
  // Time
  {
    id: "night",
    category: "time",
    weight: 1,
    terms: [
      "night*",
      "midnight",
      "moon",
      "moonlight",
      "moonbeams",
      "star",
      "stars",
      "starry",
      "starlight",
      "dark",
      "darkness",
      "dusk",
      "evening",
      "twilight",
    ],
  },
  {
    id: "day",
    category: "time",
    weight: 0.8,
    terms: ["morning", "dawn", "sunrise", "noon", "sunshine", "sunlight", "daylight", "sun"],
  },
  // Mood
  {
    id: "dread",
    category: "mood",
    weight: 1,
    terms: [
      "fear*",
      "terror*",
      "horror*",
      "dread*",
      "afraid",
      "ghast*",
      "shudder*",
      "trembl*",
      "ghost*",
      "spectre*",
      "phantom*",
      "monster*",
      "fiend*",
      "scream*",
      "shriek*",
    ],
  },
  {
    id: "sorrow",
    category: "mood",
    weight: 1,
    terms: [
      "grief",
      "griev*",
      "sorrow*",
      "tears",
      "wept",
      "weep*",
      "mourn*",
      "despair*",
      "misery",
      "wretched*",
      "sad",
      "sadness",
    ],
  },
  {
    id: "love",
    category: "mood",
    weight: 1,
    terms: ["love*", "beloved", "darling", "kiss*", "heart", "tender*", "affection*"],
  },
  {
    id: "calm",
    category: "mood",
    weight: 0.7,
    terms: ["quiet*", "peace*", "calm*", "gentle", "serene*", "rest", "resting", "tranquil*"],
  },
  // Action
  {
    id: "walk",
    category: "action",
    weight: 1,
    terms: ["walk*", "wander*", "stroll*", "stepped", "paced", "strode", "journey*", "travel*", "crossed"],
  },
  {
    id: "run",
    category: "action",
    weight: 1.3,
    terms: ["ran", "run", "running", "fled", "flee*", "rushed", "hurried", "dashed", "chased"],
  },
  { id: "sit", category: "action", weight: 1, terms: ["sat", "seated", "sitting", "sit down", "chair", "bench"] },
  {
    id: "fall",
    category: "action",
    weight: 1.3,
    terms: ["fell", "fall", "falling", "stumbled", "tripped", "collapsed", "slipped"],
    exclude: [
      "\\b(?:rain|snow|night|darkness|dusk|silence|hush|tears|shadows?|light|leaves|eyes|gaze|glance|sleep|dew|mist|frost|evening|blow|lot|choice)\\s+(?:\\w+\\s+)?(?:fell|falls?|falling)\\b",
      "\\bfell\\s+(?:asleep|in love|silent|ill|sick|to)\\b",
      "\\b(?:the\\s+)?fall\\s+of\\b",
    ],
  },
  { id: "wait", category: "action", weight: 0.9, terms: ["waited", "waiting", "wait", "lingered", "watched"] },
  {
    id: "read",
    category: "action",
    weight: 1,
    terms: ["letter*", "read", "reading", "book*", "wrote", "writing", "pen"],
  },
  // Cast size hints
  {
    id: "crowd",
    category: "cast",
    weight: 1,
    terms: ["crowd*", "villagers", "people", "company", "guests", "party", "mob", "throng"],
  },
];

export interface CompiledSignal extends SignalDef {
  pattern: RegExp;
  excludePattern: RegExp | null;
}

function termToSource(term: string): string {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, (ch) => (ch === "*" ? "*" : `\\${ch}`));
  return escaped.endsWith("*") ? `${escaped.slice(0, -1)}[\\w'-]*` : escaped;
}

export function compileSignals(defs: SignalDef[] = SIGNALS): CompiledSignal[] {
  return defs.map((def) => ({
    ...def,
    pattern: new RegExp(`\\b(?:${def.terms.map(termToSource).join("|")})\\b`, "gi"),
    excludePattern: def.exclude?.length ? new RegExp(def.exclude.join("|"), "gi") : null,
  }));
}

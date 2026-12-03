/**
 * Scene lexicon. Each signal lists exact word forms with a weight. Matching is whole-word
 * and case-insensitive. There are no prefix wildcards: "wind" must not match "window", and
 * "mist" must not match "mistress". To extend, follow `.kiro/skills/scene-rules/SKILL.md`.
 */
/**
 * Categories. The scene timeline follows environment, weather, time, mood, action, and cast.
 * The stage director also reads vehicle, size, height, and cue from each passage.
 */
export type SignalCategory =
  "environment" | "weather" | "time" | "mood" | "action" | "cast" | "vehicle" | "size" | "height" | "cue";

export interface SignalDef {
  id: string;
  category: SignalCategory;
  terms: string[];
  weight: number;
  /** Regex sources for phrases that look like a match but are not (for example "rain fell"). */
  exclude?: string[];
}

/** Splits a space-separated list. Phrases use underscores: "sit_down" becomes "sit down". */
const words = (list: string): string[] =>
  list
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.replace(/_/g, " "));

export const SIGNALS: SignalDef[] = [
  // Environment
  {
    id: "forest",
    category: "environment",
    weight: 1,
    terms: words(
      "forest forests wood woods woodland tree trees grove groves thicket thickets leaves foliage oak oaks pine pines branches glade glades",
    ),
  },
  {
    id: "ocean",
    category: "environment",
    weight: 1,
    terms: words(
      "sea seas ocean oceans wave waves shore shores ship ships sail sails tide tides beach harbour harbor deck",
    ),
  },
  {
    id: "mountains",
    category: "environment",
    weight: 1,
    terms: words(
      "mountain mountains alps summit summits peak peaks cliff cliffs glacier glaciers precipice crags valley",
    ),
  },
  {
    id: "hearth",
    category: "environment",
    weight: 1.2,
    terms: words("fire fireplace hearth fireside embers chimney blaze logs"),
  },
  {
    id: "indoors",
    category: "environment",
    weight: 0.6,
    terms: words(
      "room chamber chambers hall parlour parlor library candle candles candlelight staircase corridor corridors castle house kitchen pantry bedroom study cottage inn tavern attic cellar",
    ),
  },
  {
    id: "graveyard",
    category: "environment",
    weight: 1.3,
    terms: words(
      "grave graves graveyard graveyards gravestone tomb tombs tombstone churchyard cemetery coffin coffins crypt crypts sepulchre",
    ),
  },
  {
    id: "city",
    category: "environment",
    weight: 0.8,
    terms: words("street streets city town london paris lamp-post lamp-posts carriage carriages cab"),
  },
  // Weather
  {
    id: "rain",
    category: "weather",
    weight: 1.4,
    terms: words(
      "rain rains rained raining rainy rainfall raindrops drizzle downpour showers wet drenched umbrella umbrellas",
    ),
  },
  {
    id: "storm",
    category: "weather",
    weight: 1.6,
    terms: words("storm storms stormy thunder thunderstorm lightning tempest gale gales"),
  },
  {
    id: "snow",
    category: "weather",
    weight: 1.4,
    terms: words("snow snows snowy snowfall snowflakes frost frosty ice icy frozen winter wintry sleet"),
  },
  { id: "fog", category: "weather", weight: 1.3, terms: words("fog foggy mist mists misty haze vapour vapours vapor") },
  {
    id: "wind",
    category: "weather",
    weight: 1,
    terms: words("wind winds windy breeze breezes gust gusts howled howling blew blowing"),
  },
  // Time
  {
    id: "night",
    category: "time",
    weight: 1,
    terms: words(
      "night nights nightfall midnight moon moonlight moonbeams star stars starry starlight darkness dusk evening twilight",
    ),
  },
  {
    id: "day",
    category: "time",
    weight: 0.8,
    terms: words("morning dawn sunrise noon sunshine sunlight daylight"),
  },
  // Mood
  {
    id: "dread",
    category: "mood",
    weight: 1,
    terms: words(
      "fear feared fearful terror terrors terrified horror horrors horrible dread dreadful afraid ghastly shudder shuddered trembling trembled ghost ghosts spectre phantom monster fiend scream screamed shriek shrieked",
    ),
  },
  {
    id: "sorrow",
    category: "mood",
    weight: 1,
    terms: words(
      "grief grieve grieved sorrow sorrowful tears wept weep weeping mourn mourned mourning despair misery sad sadness",
    ),
  },
  {
    id: "love",
    category: "mood",
    weight: 1,
    terms: words("love loved loves lover lovers loving beloved darling kiss kissed kisses tenderly affection"),
  },
  {
    id: "joy",
    category: "mood",
    weight: 1,
    terms: words(
      "joy joyful joyous happy happiness delight delighted delightful glad gladness merry cheerful laughed laughing laughter smiled smiling rejoice rejoiced rejoicing",
    ),
  },
  {
    id: "anger",
    category: "mood",
    weight: 1.1,
    terms: words(
      "anger angry angrily rage raged raging fury furious wrath indignant indignation scowled cursed hatred",
    ),
  },
  {
    id: "wonder",
    category: "mood",
    weight: 0.9,
    terms: words(
      "wonder wonders wondrous marvel marvelled marvellous marvelous astonished astonishment amazed amazement awe sublime enchanted",
    ),
  },
  {
    id: "calm",
    category: "mood",
    weight: 0.7,
    terms: words("quiet quietly peace peaceful calm calmly serene tranquil"),
  },
  // Action
  {
    id: "walk",
    category: "action",
    weight: 1,
    terms: words(
      "walk walked walking wander wandered wandering stroll strolled stepped paced strode journey journeyed travelled traveled",
    ),
  },
  {
    id: "run",
    category: "action",
    weight: 1.3,
    terms: words("ran run running fled flee fleeing rushed hurried dashed chased"),
  },
  {
    id: "sit",
    category: "action",
    weight: 1,
    terms: words("sat seated sitting sit_down bench"),
  },
  {
    id: "fall",
    category: "action",
    weight: 1.3,
    terms: words("fell fall falling stumbled tripped collapsed slipped"),
    exclude: [
      "\\b(?:rain|snow|night|darkness|dusk|silence|hush|tears|shadows?|light|leaves|eyes|gaze|glance|sleep|dew|mist|frost|evening|blow|lot|choice)\\s+(?:\\w+\\s+)?(?:fell|falls?|falling)\\b",
      "\\bfell\\s+(?:asleep|in love|silent|ill|sick|to)\\b",
      "\\b(?:the\\s+)?fall\\s+of\\b",
    ],
  },
  {
    id: "wait",
    category: "action",
    weight: 0.9,
    terms: words("waited waiting lingered"),
  },
  {
    id: "read",
    category: "action",
    weight: 0.7,
    terms: words("read reading book books volumes manuscript perused"),
  },
  {
    id: "write",
    category: "action",
    weight: 0.8,
    terms: words("write wrote writing written pen ink letter letters scribbled"),
  },
  {
    id: "embrace",
    category: "action",
    weight: 1.3,
    terms: words("embrace embraced embracing hugged hug clasped kissed"),
  },
  {
    id: "fight",
    category: "action",
    weight: 1.3,
    terms: words("fight fought fighting struggle struggled battle attacked strike struck blows wrestled"),
  },
  {
    id: "sleep",
    category: "action",
    weight: 1,
    terms: words("sleep slept sleeping asleep slumber slumbered dozed"),
  },
  {
    id: "sail",
    category: "action",
    weight: 1.1,
    terms: words("sail sailed sailing sailors voyage vessel ship boat rowed rowing whaler"),
  },
  {
    id: "climb",
    category: "action",
    weight: 1.1,
    terms: words("climb climbed climbing ascend ascended ascending scaled"),
  },
  {
    id: "kneel",
    category: "action",
    weight: 1.2,
    terms: words("kneel knelt kneeling pray prayed praying prayer"),
  },
  {
    id: "gaze",
    category: "action",
    weight: 0.8,
    terms: words("gaze gazed gazing beheld behold stared staring looked_out watched"),
  },
  {
    id: "dance",
    category: "action",
    weight: 1.2,
    terms: words("dance danced dancing waltz waltzed"),
  },
  {
    id: "fly",
    category: "action",
    weight: 1.3,
    terms: words("fly flew flying flown soar soared soaring hovered"),
  },
  // Vehicles: how the cast travels.
  {
    id: "carriage",
    category: "vehicle",
    weight: 1.2,
    terms: words("carriage carriages coach coaches chaise cab diligence wagon cart"),
  },
  {
    id: "horse",
    category: "vehicle",
    weight: 1.1,
    terms: words("horse horses rode riding horseback gallop galloped galloping steed"),
  },
  {
    id: "sledge",
    category: "vehicle",
    weight: 1.3,
    terms: words("sledge sledges sled sleds sleigh"),
  },
  {
    id: "ship",
    category: "vehicle",
    weight: 1,
    terms: words("ship ships vessel boat boats sailed sailing sails"),
  },
  {
    id: "train",
    category: "vehicle",
    weight: 1.3,
    terms: words("train trains railway locomotive"),
  },
  {
    id: "balloon",
    category: "vehicle",
    weight: 1.4,
    terms: words("balloon balloons"),
  },
  {
    id: "plane",
    category: "vehicle",
    weight: 1.4,
    terms: words("aeroplane aeroplanes airplane airplanes aircraft airship"),
  },
  // Size: who is much bigger or smaller than an ordinary figure.
  {
    id: "giant",
    category: "size",
    weight: 1.3,
    terms: words("giant giants giantess gigantic colossal colossus titan"),
  },
  {
    id: "small",
    category: "size",
    weight: 1,
    terms: words("dwarf dwarfs fairy fairies elf elves pixie tiny infant child children babe"),
  },
  // Height: places to fall from or climb to.
  {
    id: "height",
    category: "height",
    weight: 1.2,
    terms: words("cliff cliffs precipice precipices summit peak abyss chasm tower towers ledge brink heights"),
  },
  // Cues: moments that get a cartoon mark (an exclamation, a question).
  {
    id: "surprise",
    category: "cue",
    weight: 1,
    terms: words("suddenly startled surprised gasped exclaimed"),
  },
  {
    id: "confusion",
    category: "cue",
    weight: 1,
    terms: words("puzzled confused perplexed bewildered wondered"),
  },
  // Cast size hints. Common words such as "people" or "party" are left out on purpose.
  {
    id: "crowd",
    category: "cast",
    weight: 1,
    terms: words("crowd crowds villagers guests mob throng multitude assembly"),
  },
];

export interface CompiledSignal extends SignalDef {
  pattern: RegExp;
  excludePattern: RegExp | null;
}

const escapeRegExp = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function compileSignals(defs: SignalDef[] = SIGNALS): CompiledSignal[] {
  return defs.map((def) => ({
    ...def,
    pattern: new RegExp(`\\b(?:${def.terms.map(escapeRegExp).join("|")})\\b`, "gi"),
    excludePattern: def.exclude?.length ? new RegExp(def.exclude.join("|"), "gi") : null,
  }));
}

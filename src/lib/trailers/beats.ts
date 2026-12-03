import type { Block } from "@/lib/content/types";
import { splitDescriptionSentences } from "@/lib/content/description";
import { scoreText } from "@/lib/scene/scoring";

/**
 * Picks a trailer's lines from the book's own opening, following the trailer guide:
 *
 * 1. hook: the most intriguing sentence (a strange fact, a contradiction, a danger)
 * 2. world: a sentence that sets the scene
 * 3. who: the person we follow, in a sentence that says something about them
 * 4. complication: trouble, without explaining it
 * 5. tension: one or two short, hard sentences
 * 6. question: a question the book itself asks, left unanswered
 *
 * Only the opening is read, so no line can give away the ending. Words are quoted exactly.
 * A beat with no suitable sentence is left out instead of being filled with generic text.
 * The rules are the same small word lists for every book, so every choice can be explained.
 */
export type BeatRole = "hook" | "world" | "who" | "complication" | "tension" | "question";

export interface TrailerBeat {
  role: BeatRole;
  text: string;
  /** Index of the block (within the blocks given) the sentence comes from, for its scene. */
  block?: number;
}

/** Sentences are drawn from this many words at the start of the story. */
const OPENING_WORDS = 4_000;
const MAX_BEATS = 7;
/** A trailer with fewer lines than this is filled from the opening's strongest remaining lines. */
const MIN_BEATS = 5;
/** A second tension line is added only while the lines so far run shorter than this. */
const SECOND_TENSION_UNTIL_SECONDS = 26;

/** Lines that talk about the book, or are dialogue tags and notes, are never used. */
const UNSUITABLE =
  /\b(chapter|volume|preface|edition|copyright|transcriber|footnote|illustration|gutenberg|notes|this book|the reader|these (tales|stories)|collection)\b|^\s*["“']?[A-Z][a-z]+ (said|replied|asked)\b/i;
/** A first line should stand on its own, not continue a sentence that came before it. */
const JOINS_ON = /^["“‘']?(and|but|or|so|nor)\b/i;
const CONTINUES = /^["“‘']?(and|but|or|so|then|for|nor|he|she|they|his|her|its|their|this|these|those)\b/i;

const STRANGE =
  /\b(secrets?|myster(y|ies|ious)|strange(ly|r)?|impossible|forbidden|unknown|curse[ds]?|monsters?|ghosts?|phantoms?|spectres?|haunted|horror|terror|dread(ful)?|murder(ed|er)?|vanish(ed)?|disappear(ed)?|mad(ness)?|evil|forebod\w*|doom(ed)?|fate|fatal|dead|death|died|dying|buried|graves?|blood|nightmares?|devils?|demons?|witch(es)?|wicked|danger(ous)?|warn(ed|ing)?|never|nobody|no one|alone|lost|fear(ed|ful)?|afraid|scream(ed)?|shudder(ed)?|trembl(ed|ing)|dream(s|ed)?|wonder|wild|savage|abyss)\b/gi;
const CONTRAST = /\b(but|yet|though|although|however|unless|until|instead|nothing|none)\b/gi;
const STAKES =
  /\b(must|cannot|can't|could not|dare[ds]?|promised?|swear|swore|risk|escape[ds]?|flee|fled|hid(e|den)?|hunt(ed)?|seek|sought|resolved?|determined|enterprise)\b/gi;

interface Sentence {
  text: string;
  position: number;
  block: number;
  strange: number;
  contrast: number;
  stakes: number;
  atmosphere: number;
}

/** A full sentence: starts with a capital (or an opening quote), ends with end punctuation, quotes balanced. */
function isWholeSentence(text: string): boolean {
  if (!/^["“‘']?\p{Lu}/u.test(text) || !/[.!?]["”’']?$/.test(text)) return false;
  const straight = (text.match(/"/g) ?? []).length;
  const open = (text.match(/“/g) ?? []).length;
  const close = (text.match(/”/g) ?? []).length;
  const singleOpen = (text.match(/‘/g) ?? []).length;
  const singleClose = (text.match(/’/g) ?? []).length;
  return straight % 2 === 0 && open === close && singleOpen <= singleClose;
}

/** Headings and contents lines are in capitals; a trailer line is prose. */
function mostlyCapitals(text: string): boolean {
  const letters = text.replace(/[^\p{L}]/gu, "");
  return letters.length > 0 && letters.replace(/\P{Lu}/gu, "").length / letters.length > 0.4;
}

/**
 * Scanned books keep marks of the printed page. Words split at line ends ("excite-ment") are
 * skipped. A space before punctuation ("mess ;") is only typesetting, so it is closed up for
 * display; the words themselves are never changed.
 */
const SCAN_MARKS = /\p{Ll}-\p{Ll}{2,}/u;
/** A sentence that switches between speech and narration mid-way reads badly out of context. */
const MIXED_DIALOGUE = /\S["”’']\s*(and|said|asked|cried|he|she)\b|[;,]["”’']\s/;

/** Dates, coordinates, and measurements read badly in a trailer. */
function hasFigures(text: string): boolean {
  return (text.match(/\d/g) ?? []).length >= 2 || /[°′″]/.test(text);
}

function distinctMatches(text: string, pattern: RegExp): number {
  return new Set((text.match(pattern) ?? []).map((m) => m.toLowerCase())).size;
}

function atmosphereScore(text: string): number {
  return scoreText(text)
    .filter((h) => h.category !== "cast")
    .reduce((sum, h) => sum + (h.category === "action" ? h.score * 0.5 : h.score), 0);
}

function openingSentences(blocks: Block[]): Sentence[] {
  const sentences: Sentence[] = [];
  let words = 0;
  for (const [blockIndex, block] of blocks.entries()) {
    if (block.kind !== "paragraph") continue;
    const clean = block.text
      .replace(/_/g, "")
      .replace(/\s+/g, " ")
      .replace(/ ([;:,!?])/g, "$1")
      .trim();
    for (const raw of splitDescriptionSentences(clean)) {
      const text = raw.trim();
      if (!isWholeSentence(text) || UNSUITABLE.test(text) || hasFigures(text)) continue;
      if (SCAN_MARKS.test(text) || MIXED_DIALOGUE.test(text) || JOINS_ON.test(text) || mostlyCapitals(text)) continue;
      // Speech broken off with a dash makes no sense on its own.
      if (/—["”’'?!.]*$/.test(text) || /—\?/.test(text)) continue;
      sentences.push({
        text,
        position: sentences.length,
        block: blockIndex,
        strange: Math.min(4, distinctMatches(text, STRANGE)),
        contrast: Math.min(2, distinctMatches(text, CONTRAST)),
        stakes: Math.min(2, distinctMatches(text, STAKES)),
        atmosphere: atmosphereScore(text),
      });
    }
    words += block.text.split(/\s+/).length;
    if (words > OPENING_WORDS) break;
  }
  return sentences;
}

const NOT_NAMES = new Set(
  "The A An I My Our His Her Its Their This That These Those There Then When What Who Why How Where But And Yet So For Oh Ah Yes No Not Mr Mrs Miss Dr Sir Madam Lady Lord God Heaven Chapter Letter Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December English French German Christmas".split(
    " ",
  ),
);
const SPEECH_AFTER = /^(said|cried|asked|replied|answered|whispered|shouted|exclaimed)\b/;
const TITLE_BEFORE = /\b(Mr|Mrs|Miss|Dr|Captain|Sir|Lady|Lord|Uncle|Aunt|Professor|Count|Madame|Monsieur)\.?\s$/;

/**
 * The person the opening follows: the most mentioned name, counting names next to a title
 * ("Mr. Utterson") or a speech verb ("said Jonathan") more, since places get neither. When the
 * opening is told by "I" and no name stands out, the narrator is the one we follow.
 */
export function mainCharacter(sentences: string[]): { name: string } | { narrator: true } | null {
  const counts = new Map<string, number>();
  let firstPerson = 0;
  for (const sentence of sentences) {
    firstPerson += (sentence.match(/\b(I|my|me)\b/g) ?? []).length;
    for (const match of sentence.matchAll(/(?<=\S\s+)([A-Z][a-z]{2,})\b/g)) {
      const name = match[1]!;
      if (NOT_NAMES.has(name)) continue;
      const before = sentence.slice(0, match.index);
      const after = sentence.slice(match.index + name.length).replace(/^[,"”’']*\s*/, "");
      const weight = 1 + (TITLE_BEFORE.test(before) ? 2 : 0) + (SPEECH_AFTER.test(after) ? 2 : 0);
      counts.set(name, (counts.get(name) ?? 0) + weight);
    }
  }
  const [top] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  // A journal or letters: "I" is on every page and outweighs any one name.
  if (firstPerson >= 30 && (!top || top[1] * 3 < firstPerson)) return { narrator: true };
  if (top && top[1] >= 5) return { name: top[0] };
  if (firstPerson >= 12) return { narrator: true };
  return null;
}

const intrigue = (s: Sentence) => s.strange * 1.2 + s.contrast * 0.6 + s.stakes * 0.6;
const fits = (s: Sentence, min: number, max: number) => s.text.length >= min && s.text.length <= max;
const isQuestion = (s: Sentence) => /\?["”’']?$/.test(s.text);

function best(pool: Sentence[], score: (s: Sentence) => number, used: Set<number>): Sentence | null {
  let winner: Sentence | null = null;
  let top = 0;
  for (const s of pool) {
    if (used.has(s.position)) continue;
    const value = score(s);
    if (value > top) {
      top = value;
      winner = s;
    }
  }
  if (winner) used.add(winner.position);
  return winner;
}

/** Earlier sentences win ties: the first pages are where a reader starts. */
const early = (s: Sentence) => 0.4 / (1 + s.position / 20);

export function pickTrailerBeats(blocks: Block[]): TrailerBeat[] {
  const sentences = openingSentences(blocks);
  const used = new Set<number>();
  const beats: TrailerBeat[] = [];
  const add = (role: BeatRole, s: Sentence | null) => {
    if (s) beats.push({ role, text: s.text, block: s.block });
  };

  // 1. The hook: strange and specific, standing on its own, never a question.
  add(
    "hook",
    best(
      sentences,
      (s) =>
        fits(s, 40, 160) && !isQuestion(s) && !CONTINUES.test(s.text) && intrigue(s) >= 1.2
          ? intrigue(s) + s.atmosphere * 0.3 + early(s)
          : 0,
      used,
    ),
  );

  // 2. The world, then 3. who we follow.
  const world = best(
    sentences,
    (s) => (fits(s, 40, 170) && !isQuestion(s) && s.atmosphere >= 0.8 ? s.atmosphere + early(s) : 0),
    used,
  );
  add("world", world);

  const character = mainCharacter(sentences.map((s) => s.text));
  const mentions = (s: Sentence) =>
    character && "name" in character
      ? new RegExp(`\\b${character.name}\\b`).test(s.text)
      : character
        ? /\b(I am|I was|I have|I had|my)\b/.test(s.text)
        : false;
  const who = best(
    sentences,
    (s) =>
      fits(s, 40, 170) && !isQuestion(s) && mentions(s) ? 0.5 + intrigue(s) * 0.6 + s.atmosphere * 0.4 + early(s) : 0,
    used,
  );
  add("who", who);
  if (!who) {
    add(
      "world",
      best(sentences, (s) => (fits(s, 40, 170) && !isQuestion(s) && s.atmosphere >= 0.8 ? s.atmosphere : 0), used),
    );
  }

  // 4. The complication: trouble and stakes.
  add(
    "complication",
    best(
      sentences,
      (s) =>
        fits(s, 40, 170) && !isQuestion(s) && s.strange + s.stakes >= 2 ? intrigue(s) + s.stakes * 0.6 + early(s) : 0,
      used,
    ),
  );

  // 5. Tension: short and hard.
  for (let i = 0; i < 2 && beats.length < MAX_BEATS - 1; i++) {
    if (i === 1 && beats.reduce((sum, b) => sum + beatSeconds(b), 0) > SECOND_TENSION_UNTIL_SECONDS) break;
    add(
      "tension",
      best(
        sentences,
        (s) =>
          fits(s, 25, 80) && !isQuestion(s) && s.strange >= 1 && s.text.split(" ").length >= 4
            ? s.strange + (/!["”’']?$/.test(s.text) ? 0.5 : 0) + (80 - s.text.length) / 80
            : 0,
        used,
      ),
    );
  }

  // 6. A question the book asks, left open.
  add(
    "question",
    best(
      sentences,
      (s) =>
        fits(s, 20, 150) && isQuestion(s) && !CONTINUES.test(s.text) && intrigue(s) >= 0.6 ? intrigue(s) + early(s) : 0,
      used,
    ),
  );

  // A thin opening still makes a full trailer: the strongest remaining lines, in reading
  // order, set the scene before the question (or the title).
  if (beats.length < MIN_BEATS) {
    const fill: Sentence[] = [];
    for (let i = beats.length; i < MIN_BEATS; i++) {
      const s = best(
        sentences,
        (c) =>
          fits(c, 30, 170) && !isQuestion(c) && (intrigue(c) >= 0.6 || c.atmosphere >= 0.8)
            ? intrigue(c) + c.atmosphere + early(c)
            : 0,
        used,
      );
      if (!s) break;
      fill.push(s);
    }
    const question = beats.at(-1)?.role === "question" ? beats.pop()! : null;
    fill
      .sort((a, b) => a.position - b.position)
      .forEach((s) => beats.push({ role: "world", text: s.text, block: s.block }));
    if (question) beats.push(question);
  }
  return beats.slice(0, MAX_BEATS);
}

/** How long a beat stays on screen (about 230 words a minute): time to read it, with short tension lines cutting faster. */
export function beatSeconds(beat: TrailerBeat): number {
  const chars = beat.text.length;
  if (beat.role === "tension") return Math.min(3.4, Math.max(2, 1.2 + chars * 0.035));
  return Math.min(6.2, Math.max(2.6, 1.2 + chars * 0.038));
}

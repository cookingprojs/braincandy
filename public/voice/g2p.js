// BrainCandy text-to-phonemes for the natural voice (MIT).
//
// Turns English text into the phonemes the Kokoro voice model reads, without eSpeak (which
// is GPL): words are looked up in the misaki pronunciation dictionaries (Apache-2.0, by
// hexgrad, the same symbols Kokoro was trained on), endings such as -s, -ed, -ing and -ly are
// added to a known word by rule, and words no dictionary has are sounded out by simple
// letter rules. The text clean-up (quotes, titles, years, money) follows kokoro.js's
// `normalize_text` (Apache-2.0, hexgrad/kokoro).

const ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** Spells out a whole number below a billion. */
export function numberWords(n) {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numberWords(n % 100) : "");
  if (n < 1e6) return numberWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberWords(n % 1000) : "");
  if (n < 1e9) return numberWords(Math.floor(n / 1e6)) + " million" + (n % 1e6 ? " " + numberWords(n % 1e6) : "");
  return String(n)
    .split("")
    .map((d) => ONES[Number(d)])
    .join(" ");
}

/** Years read as years ("1818" is "eighteen eighteen"), other numbers as numbers. */
function sayNumber(digits) {
  const n = Number(digits);
  if (digits.length === 4 && n >= 1100 && n < 2000) {
    const hi = Math.floor(n / 100);
    const lo = n % 100;
    return numberWords(hi) + (lo === 0 ? " hundred" : lo < 10 ? " oh " + ONES[lo] : " " + numberWords(lo));
  }
  if (digits.length > 9)
    return digits
      .split("")
      .map((d) => ONES[Number(d)])
      .join(" ");
  return numberWords(n);
}

const ORDINAL = {
  one: "first",
  two: "second",
  three: "third",
  five: "fifth",
  eight: "eighth",
  nine: "ninth",
  twelve: "twelfth",
};

/** "11th" is "eleventh", "21st" is "twenty first". */
function sayOrdinal(digits) {
  const words = numberWords(Number(digits)).split(" ");
  const last = words.pop();
  const ord = ORDINAL[last] ?? (last.endsWith("y") ? last.slice(0, -1) + "ieth" : last + "th");
  return [...words, ord].join(" ");
}

export function normalize(text) {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/--+/g, "—")
    .replace(/_/g, "")
    .replace(/\bD[Rr]\.(?= [A-Z])/g, "Doctor")
    .replace(/\b(?:Mr\.|MR\.(?= [A-Z]))/g, "Mister")
    .replace(/\b(?:Mrs\.|MRS\.(?= [A-Z]))/g, "Missus")
    .replace(/\b(?:Ms\.|MS\.(?= [A-Z]))/g, "Miss")
    .replace(/\bSt\.(?= [A-Z])/g, "Saint")
    .replace(/\betc\.(?! [A-Z])/gi, "etcetera")
    .replace(/(?<=\d),(?=\d{3})/g, "")
    .replace(/[$£](\d+)/g, (_, d) => `${sayNumber(d)} ${_.startsWith("$") ? "dollars" : "pounds"}`)
    .replace(/\b(\d+)(?:st|nd|rd|th)\b/gi, (_, d) => ` ${sayOrdinal(d)} `)
    .replace(/\d+/g, (d) => ` ${sayNumber(d)} `)
    .replace(/\s+/g, " ")
    .trim();
}

const VOICELESS = new Set(["p", "t", "k", "f", "θ"]);
const SIBILANT = new Set(["s", "z", "ʃ", "ʒ", "ʧ", "ʤ"]);
const VOWEL_PHONES = /[AIOWYaeiouæɑɐɒɔəɛɜɪʊʌᵊᵻ]/;

function lastPhone(ps) {
  const plain = ps.replace(/[ˈˌː]/g, "");
  return plain[plain.length - 1] ?? "";
}

function plural(ps) {
  const last = lastPhone(ps);
  if (SIBILANT.has(last)) return ps + "ᵻz";
  if (VOICELESS.has(last)) return ps + "s";
  return ps + "z";
}

function past(ps) {
  const last = lastPhone(ps);
  if (last === "t" || last === "d") return ps + "ᵻd";
  if (VOICELESS.has(last) || last === "s" || last === "ʃ" || last === "ʧ") return ps + "t";
  return ps + "d";
}

/** The lexicon's entry for a word, trying its case as written, lower case, and capitalized. */
function entry(lexicon, word) {
  const forms = [word, word.toLowerCase(), word[0].toUpperCase() + word.slice(1).toLowerCase()];
  for (const dict of lexicon) {
    for (const form of forms) {
      const value = dict[form];
      if (typeof value === "string") return value;
      if (value && typeof value === "object") return value.DEFAULT ?? Object.values(value).find(Boolean) ?? null;
    }
  }
  return null;
}

/** Endings added to a known word: ran + ning, hope + d, cat + s, quick + ly. */
function withEnding(lexicon, word) {
  const w = word.toLowerCase();
  const tryStem = (stem) => (stem.length > 1 ? entry(lexicon, stem) : null);
  if (w.endsWith("'s")) {
    const base = lookup(lexicon, word.slice(0, -2));
    if (base) return plural(base);
  }
  if (w.endsWith("s") && !w.endsWith("ss")) {
    const base = tryStem(w.slice(0, -1)) ?? (w.endsWith("es") ? tryStem(w.slice(0, -2)) : null);
    if (base) return plural(base);
    if (w.endsWith("ies")) {
      const y = tryStem(w.slice(0, -3) + "y");
      if (y) return y + "z";
    }
  }
  if (w.endsWith("ed")) {
    const stem = w.slice(0, -2);
    const base =
      tryStem(stem) ??
      tryStem(stem + "e") ??
      (stem.length > 2 && stem.at(-1) === stem.at(-2) ? tryStem(stem.slice(0, -1)) : null) ??
      (stem.endsWith("i") ? tryStem(stem.slice(0, -1) + "y") : null);
    if (base) return past(base);
  }
  if (w.endsWith("ing")) {
    const stem = w.slice(0, -3);
    const base =
      tryStem(stem) ??
      tryStem(stem + "e") ??
      (stem.length > 2 && stem.at(-1) === stem.at(-2) ? tryStem(stem.slice(0, -1)) : null);
    if (base) return base + "ɪŋ";
  }
  if (w.endsWith("ly")) {
    const base = tryStem(w.slice(0, -2)) ?? (w.endsWith("ily") ? tryStem(w.slice(0, -3) + "y") : null);
    if (base) return base.replace(/i$/, "") + "li";
  }
  return null;
}

// Letter rules for words no dictionary has (rare names, old spellings). Longest match first.
const LETTERS = [
  ["tion", "ʃən"],
  ["sion", "ʒən"],
  ["ough", "ɔ"],
  ["eigh", "A"],
  ["igh", "I"],
  ["tch", "ʧ"],
  ["dge", "ʤ"],
  ["sch", "sk"],
  ["ch", "ʧ"],
  ["sh", "ʃ"],
  ["th", "θ"],
  ["ph", "f"],
  ["wh", "w"],
  ["ck", "k"],
  ["ng", "ŋ"],
  ["qu", "kw"],
  ["gh", "ɡ"],
  ["kn", "n"],
  ["wr", "ɹ"],
  ["ee", "i"],
  ["ea", "i"],
  ["ie", "i"],
  ["oo", "u"],
  ["ou", "W"],
  ["ow", "O"],
  ["oa", "O"],
  ["ai", "A"],
  ["ay", "A"],
  ["ei", "A"],
  ["ey", "A"],
  ["oi", "Y"],
  ["oy", "Y"],
  ["au", "ɔ"],
  ["aw", "ɔ"],
  ["ar", "ɑɹ"],
  ["er", "əɹ"],
  ["ir", "ɜɹ"],
  ["ur", "ɜɹ"],
  ["or", "ɔɹ"],
  ["a", "æ"],
  ["e", "ɛ"],
  ["i", "ɪ"],
  ["o", "ɑ"],
  ["u", "ʌ"],
  ["y", "ɪ"],
  ["b", "b"],
  ["c", "k"],
  ["d", "d"],
  ["f", "f"],
  ["g", "ɡ"],
  ["h", "h"],
  ["j", "ʤ"],
  ["k", "k"],
  ["l", "l"],
  ["m", "m"],
  ["n", "n"],
  ["p", "p"],
  ["r", "ɹ"],
  ["s", "s"],
  ["t", "t"],
  ["v", "v"],
  ["w", "w"],
  ["x", "ks"],
  ["z", "z"],
];

/** Sounds a word out letter by letter groups, with the stress on its first vowel. */
export function soundOut(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  // A silent final e lengthens nothing here, but is not spoken.
  if (w.length > 3 && w.endsWith("e") && !/[aeiouy]e$/.test(w)) w = w.slice(0, -1);
  // Doubled consonants are said once ("Saville").
  w = w.replace(/([bcdfgklmnprstvz])\1/g, "$1");
  let out = "";
  let i = 0;
  while (i < w.length) {
    const rule = LETTERS.find(([g]) => w.startsWith(g, i));
    if (!rule) {
      i++;
      continue;
    }
    // "y" at the end of a word is "ee"; "c" and "g" soften before e, i, y.
    let ps = rule[1];
    if (rule[0] === "y" && i === w.length - 1 && i > 0) ps = "i";
    if ((rule[0] === "c" || rule[0] === "g") && /[eiy]/.test(w[i + 1] ?? "")) ps = rule[0] === "c" ? "s" : "ʤ";
    out += ps;
    i += rule[0].length;
  }
  const first = out.search(VOWEL_PHONES);
  return first > 0 ? out.slice(0, first) + "ˈ" + out.slice(first) : first === 0 ? "ˈ" + out : out;
}

/** One word's phonemes: the dictionary, then a known word with an ending, then the letter rules. */
export function lookup(lexicon, word) {
  return entry(lexicon, word) ?? withEnding(lexicon, word) ?? null;
}

const TOKEN = /([A-Za-z]+(?:'[A-Za-z]+)*)|([;:,.!?—…"()])|(\s+)|([^\s])/g;

/**
 * Phonemes for a piece of text. `lexicon` is the list of dictionaries to look in, best first
 * (misaki's gold, then silver). Punctuation is kept, since the voice uses it for pauses.
 */
export function phonemize(text, lexicon) {
  const parts = [];
  for (const m of normalize(text).replace(/-/g, " ").matchAll(TOKEN)) {
    if (m[1]) parts.push({ word: m[1], ps: lookup(lexicon, m[1]) ?? soundOut(m[1]) });
    else if (m[2]) parts.push({ punct: m[2] === "(" || m[2] === ")" ? "," : m[2] });
  }
  // "the" is "thee" before a vowel sound and "thuh" otherwise; "a" is unstressed.
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p.word) continue;
    const w = p.word.toLowerCase();
    const next = parts[i + 1]?.ps ?? "";
    if (w === "the") p.ps = VOWEL_PHONES.test(next.replace(/[ˈˌ]/g, "")[0] ?? "") ? "ði" : "ðə";
    else if (w === "a" && p.word !== "A") p.ps = "ə";
    else if (p.word === "A" && i > 0 && parts[i - 1].word) p.ps = "ə";
  }
  let out = "";
  for (const p of parts) {
    if (p.punct) {
      if (p.punct === '"') continue;
      out = out.trimEnd() + p.punct + " ";
    } else out += p.ps + " ";
  }
  return out.trim();
}

/** The voice reads at most about 500 phonemes at once; longer text is cut at pauses. */
export function chunks(phonemes, max = 400) {
  if (phonemes.length <= max) return [phonemes];
  const out = [];
  let rest = phonemes;
  while (rest.length > max) {
    let cut = -1;
    for (const mark of [". ", "! ", "? ", "; ", ": ", ", ", "— ", " "]) {
      const at = rest.lastIndexOf(mark, max);
      if (at > max * 0.4) {
        cut = at + mark.length;
        break;
      }
    }
    if (cut < 0) cut = max;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut);
  }
  if (rest.trim()) out.push(rest.trim());
  return out;
}

const VOWEL_START = /[aeiouæɑɐɒɔəɛɜɪʊʌᵊᵻAIOQWY]/;

/** "ee" is long in a word, unless it is the word's last sound and not the stressed vowel. */
function longEe(word) {
  return word.replace(/i(?![ːə])/g, (m, at) => {
    if (at < word.length - 1) return "iː";
    const stress = Math.max(word.lastIndexOf("ˈ"), word.lastIndexOf("ˌ"));
    const stressed = stress >= 0 && !VOWEL_START.test(word.slice(stress + 1, at));
    return stressed ? "iː" : "i";
  });
}

const DIPHTHONGS = { A: "eɪ", I: "aɪ", O: "oʊ", Q: "əʊ", W: "aʊ", Y: "ɔɪ", ᵊ: "ə", ʤ: "dʒ", ʧ: "tʃ" };

/**
 * misaki's symbols as the IPA eSpeak writes (what Piper voices were trained on): the
 * diphthong letters are spelled out, and American English gets eSpeak's long vowels and
 * r-coloured vowels ("bird" bˈɜːd, "father" fˈɑːðɚ). British entries already use them.
 */
export function toEspeak(phonemes, dialect) {
  let ps = phonemes;
  if (dialect === "us")
    ps = ps
      .replace(/ɜɹ/g, "ɜː")
      .replace(/əɹ/g, "ɚ")
      .replace(/ɑ(?!ː)/g, "ɑː")
      .replace(/ɔ(?![ːɪ])/g, "ɔː")
      .replace(/u(?!ː)/g, "uː")
      // A long "ee", except an unstressed one at the end of a word ("happy").
      .replace(/[^\s,.;:!?—…]+/g, longEe);
  ps = ps.replace(/[AIOQWYᵊʤʧ]/g, (c) => DIPHTHONGS[c]);
  return ps.replace(/—/g, ",").replace(/…/g, ".");
}

"use client";

/**
 * Translation on the reader's device, with the browser's built-in Translator API (Chrome and
 * Edge on computers). The text never leaves the device and there is no cost or limit. Where
 * the browser does not have it, translation is not offered. The book's words are never
 * replaced: translations are shown next to them, marked as translations.
 */

/** The subset of the built-in Translator API that BrainCandy uses. */
interface BuiltInTranslator {
  translate(text: string): Promise<string>;
}

interface TranslatorStatic {
  availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(options: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (m: EventTarget) => void;
  }): Promise<BuiltInTranslator>;
}

/** Languages offered, with their own names, so readers can find their language. */
export const LANGUAGES: Array<{ code: string; name: string }> = [
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "it", name: "Italiano" },
  { code: "pt", name: "Português" },
  { code: "nl", name: "Nederlands" },
  { code: "pl", name: "Polski" },
  { code: "tr", name: "Türkçe" },
  { code: "ru", name: "Русский" },
  { code: "uk", name: "Українська" },
  { code: "ar", name: "العربية" },
  { code: "hi", name: "हिन्दी" },
  { code: "bn", name: "বাংলা" },
  { code: "zh", name: "中文" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "sw", name: "Kiswahili" },
];

const api = (): TranslatorStatic | null =>
  typeof self !== "undefined" && "Translator" in self
    ? (self as unknown as { Translator: TranslatorStatic }).Translator
    : null;

export function translationSupported(): boolean {
  return api() !== null;
}

let usable: Promise<boolean> | null = null;

/**
 * Whether this browser can really translate from English: some browsers have the API but no
 * language models. Checked once per page.
 */
export function translationUsable(): Promise<boolean> {
  const Translator = api();
  if (!Translator) return Promise.resolve(false);
  usable ??= Translator.availability({ sourceLanguage: "en", targetLanguage: defaultTarget() })
    .then((a) => a !== "unavailable")
    .catch(() => false);
  return usable;
}

/** The reader's own language when it is offered, otherwise Spanish. */
export function defaultTarget(): string {
  const own = typeof navigator !== "undefined" ? navigator.language.slice(0, 2).toLowerCase() : "es";
  return LANGUAGES.some((l) => l.code === own) ? own : "es";
}

const translators = new Map<string, Promise<BuiltInTranslator | null>>();
const results = new Map<string, Promise<string | null>>();

/**
 * A translator into `target`, created once. The first use of a language may download its
 * model, which the browser does once and then keeps; `onProgress` reports 0 to 1.
 */
function translatorFor(target: string, onProgress?: (share: number) => void): Promise<BuiltInTranslator | null> {
  let job = translators.get(target);
  if (!job) {
    const Translator = api();
    job = Translator
      ? Translator.availability({ sourceLanguage: "en", targetLanguage: target })
          .then((availability) =>
            availability === "unavailable"
              ? null
              : Translator.create({
                  sourceLanguage: "en",
                  targetLanguage: target,
                  monitor: (m) =>
                    m.addEventListener("downloadprogress", (e) =>
                      onProgress?.((e as unknown as { loaded: number }).loaded),
                    ),
                }),
          )
          .catch(() => null)
      : Promise.resolve(null);
    translators.set(target, job);
    // A failed attempt can be retried later.
    void job.then((t) => t === null && translators.delete(target));
  }
  return job;
}

/** Translates one paragraph, remembering the result. Resolves to null when it cannot. */
export function translate(text: string, target: string, onProgress?: (share: number) => void): Promise<string | null> {
  const key = `${target}\u0000${text}`;
  let job = results.get(key);
  if (!job) {
    job = translatorFor(target, onProgress)
      .then((t) => (t ? t.translate(text.replace(/_/g, "")) : null))
      .catch(() => null);
    results.set(key, job);
    void job.then((r) => r === null && results.delete(key));
  }
  return job;
}

/** Starts the language model download on the reader's tap, which the browser requires. */
export function prepareTranslation(target: string, onProgress?: (share: number) => void): Promise<boolean> {
  return translatorFor(target, onProgress).then(Boolean);
}

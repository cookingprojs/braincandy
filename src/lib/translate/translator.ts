"use client";

import { diagnose } from "@/lib/diagnostics";
import { deviceModelDownloaded, deviceTranslate, deviceTranslationSupported, loadDeviceModel } from "./device";
import { DEVICE_MODELS } from "./device-models";

/**
 * Translation on the reader's device. The text never leaves the device and there is no cost
 * or limit. Two ways, behind one interface:
 *
 * - the browser's built-in Translator API (Chrome and Edge on computers), when it has the
 *   language;
 * - otherwise (phones), an OPUS-MT model running in a worker (see device.ts), downloaded once
 *   after the reader agrees to its size.
 *
 * The book's words are never replaced: translations are shown next to them, marked as
 * translations.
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
  { code: "sv", name: "Svenska" },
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
  return api() !== null || deviceTranslationSupported();
}

/** The languages this browser can translate into: all of them with a built-in translator, otherwise those with a device model. */
export function languagesOffered(): Array<{ code: string; name: string }> {
  return api() ? LANGUAGES : LANGUAGES.filter((l) => DEVICE_MODELS.has(l.code));
}

const builtIn = new Map<string, Promise<boolean>>();
const AVAILABILITY_TIMEOUT_MS = 3000;

/** Whether the built-in translator can translate English into `target`. */
function builtInHas(target: string): Promise<boolean> {
  const Translator = api();
  if (!Translator) return Promise.resolve(false);
  let job = builtIn.get(target);
  if (!job) {
    // Some browsers never answer; after a few seconds the answer is no.
    const noAnswer = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), AVAILABILITY_TIMEOUT_MS));
    job = Promise.race([
      Translator.availability({ sourceLanguage: "en", targetLanguage: target }).then((a) => a !== "unavailable"),
      noAnswer,
    ]).catch(() => false);
    builtIn.set(target, job);
  }
  return job;
}

export type TranslationPlan =
  { kind: "built-in" } | { kind: "device"; downloaded: boolean; megabytes: number } | { kind: "none" };

/** How a language would be translated here, and whether the reader must agree to a download first. */
export async function translationPlan(target: string): Promise<TranslationPlan> {
  const plan = await planFor(target);
  diagnose("translate-plan", { target, ...plan });
  return plan;
}

async function planFor(target: string): Promise<TranslationPlan> {
  if (await builtInHas(target)) return { kind: "built-in" };
  const model = DEVICE_MODELS.get(target);
  if (model && deviceTranslationSupported())
    return { kind: "device", downloaded: deviceModelDownloaded(target), megabytes: model.megabytes };
  return { kind: "none" };
}

let usable: Promise<boolean> | null = null;

/**
 * Whether this browser can really translate from English: some browsers have the API but no
 * language models. Checked once per page.
 */
export function translationUsable(): Promise<boolean> {
  usable ??= translationPlan(defaultTarget()).then((plan) => plan.kind !== "none");
  return usable;
}

/** The reader's own language when it is offered, otherwise Spanish. */
export function defaultTarget(): string {
  const own = typeof navigator !== "undefined" ? navigator.language.slice(0, 2).toLowerCase() : "es";
  return languagesOffered().some((l) => l.code === own) ? own : "es";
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

/**
 * Translates one paragraph, remembering the result. Resolves to null when it cannot. A device
 * model is used only once the reader has downloaded it. `priority` says how far the
 * paragraph is from the reader's view (smaller is sooner).
 */
/** A paragraph that is not translated within this long shows as unavailable instead of waiting forever. */
const PARAGRAPH_TIMEOUT_MS = 60_000;
let reported = 0;

export function translate(text: string, target: string, priority: () => number = () => 0): Promise<string | null> {
  const key = `${target}\u0000${text}`;
  let job = results.get(key);
  if (!job) {
    const clean = text.replace(/_/g, "");
    job = translationPlan(target)
      .then((plan) => {
        if (plan.kind === "built-in") return translatorFor(target).then((t) => (t ? t.translate(clean) : null));
        if (plan.kind === "device" && plan.downloaded) return deviceTranslate(clean, target, priority);
        return null;
      })
      .catch(() => null);
    const slow = new Promise<null>((resolve) => setTimeout(() => resolve(null), PARAGRAPH_TIMEOUT_MS));
    job = Promise.race([job, slow]);
    void job.then((r) => reported++ < 5 && diagnose("translate-result", { target, ok: r !== null }));
    results.set(key, job);
    void job.then((r) => r === null && results.delete(key));
  }
  return job;
}

/**
 * Starts the language model download on the reader's tap (the built-in translator requires a
 * tap, and a device model needs the reader's agreement). `onProgress` reports 0 to 1.
 */
export async function prepareTranslation(target: string, onProgress?: (share: number) => void): Promise<boolean> {
  const plan = await translationPlan(target);
  if (plan.kind === "built-in") {
    const ready = await translatorFor(target, onProgress).then(Boolean);
    diagnose("translate-builtin", { target, ready });
    if (ready) return true;
    // Some phones list a built-in translator that then fails to start. From now on this
    // language uses the model on the device instead (after the reader agrees to it).
    builtIn.set(target, Promise.resolve(false));
    return false;
  }
  if (plan.kind === "device") return loadDeviceModel(target, onProgress);
  return false;
}

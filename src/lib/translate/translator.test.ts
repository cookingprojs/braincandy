import { afterEach, describe, expect, it, vi } from "vitest";

/** A stand-in for the browser's built-in Translator API. */
function installStub(availability: string) {
  const translate = vi.fn(async (text: string) => `[es] ${text}`);
  (globalThis as unknown as { self: unknown }).self = globalThis;
  (globalThis as unknown as { Translator: unknown }).Translator = {
    availability: vi.fn(async () => availability),
    create: vi.fn(async () => ({ translate })),
  };
  return translate;
}

afterEach(() => {
  delete (globalThis as unknown as { Translator?: unknown }).Translator;
  vi.resetModules();
});

describe("on-device translation", () => {
  it("translates once and reuses the result, without emphasis marks", async () => {
    const stub = installStub("available");
    const { translate, translationSupported } = await import("./translator");
    expect(translationSupported()).toBe(true);
    expect(await translate("It was _dark_.", "es")).toBe("[es] It was dark.");
    await translate("It was _dark_.", "es");
    expect(stub).toHaveBeenCalledTimes(1);
  });

  it("gives null for a language the browser cannot translate into", async () => {
    installStub("unavailable");
    const { translate } = await import("./translator");
    expect(await translate("Hello.", "xx")).toBeNull();
  });
});

describe("translation on phones (a model on the device)", () => {
  afterEach(() => {
    for (const key of ["Worker", "window"]) delete (globalThis as Record<string, unknown>)[key];
  });

  function phone(downloaded: string[] = []) {
    const created = vi.fn();
    const store = new Map([["braincandy:translation-models", JSON.stringify(downloaded)]]);
    Object.assign(globalThis, {
      Worker: class {
        constructor() {
          created();
        }
        postMessage() {}
        terminate() {}
      },
      window: { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: () => {} } },
    });
    return created;
  }

  it("offers the languages that have a device model, with their download size", async () => {
    phone();
    const { languagesOffered, translationPlan } = await import("./translator");
    expect(languagesOffered().map((l) => l.code)).toContain("es");
    expect(languagesOffered().map((l) => l.code)).not.toContain("ja");
    expect(await translationPlan("es")).toEqual({ kind: "device", downloaded: false, megabytes: 119 });
    expect(await translationPlan("ja")).toEqual({ kind: "none" });
  });

  it("never downloads a model before the reader agrees", async () => {
    const created = phone();
    const { translate } = await import("./translator");
    expect(await translate("Hello.", "es")).toBeNull();
    expect(created).not.toHaveBeenCalled();
  });

  it("knows a model the reader already downloaded", async () => {
    phone(["fr"]);
    const { translationPlan } = await import("./translator");
    expect(await translationPlan("fr")).toEqual({ kind: "device", downloaded: true, megabytes: 113 });
  });
});

describe("translationPieces", () => {
  it("keeps whole sentences together, each piece short enough for the model", async () => {
    const { translationPieces } = await import("./device-models");
    const sentence = "The night was long and the wind did not stop for a moment. ";
    const pieces = translationPieces(sentence.repeat(20).trim());
    expect(pieces.length).toBeGreaterThan(2);
    for (const piece of pieces) {
      expect(piece.length).toBeLessThanOrEqual(400);
      expect(piece).toMatch(/\.$/);
    }
    expect(pieces.join(" ")).toBe(sentence.repeat(20).trim());
  });
});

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

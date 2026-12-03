import { describe, expect, it, vi } from "vitest";
import { pickVoice, rateForPace } from "./speech";

const voice = (name: string, lang = "en-US", isDefault = false) =>
  ({ name, lang, default: isDefault }) as unknown as SpeechSynthesisVoice;

describe("narration voices", () => {
  it("prefers natural-sounding English voices, and the reader's choice when it exists", () => {
    const voices = [
      voice("Basic", "en-US", true),
      voice("Amélie", "fr-FR"),
      voice("Google UK English Female", "en-GB"),
    ];
    expect(pickVoice(voices, "")?.name).toBe("Google UK English Female");
    expect(pickVoice(voices, "Basic")?.name).toBe("Basic");
    expect(pickVoice([], "")).toBeNull();
  });

  it("maps the reading pace to a clear speaking rate", () => {
    expect(rateForPace(180)).toBe(1);
    expect(rateForPace(20)).toBe(0.4);
    expect(rateForPace(1500)).toBe(3);
  });
});

describe("speakSentence on phones", () => {
  function fakeVoice(error?: string) {
    const spoken: string[] = [];
    let busy = false;
    const synth = {
      get speaking() {
        return busy;
      },
      pending: false,
      getVoices: () => [],
      cancel: vi.fn(() => {
        busy = false;
      }),
      speak: vi.fn((u: { text: string; onend?: () => void; onerror?: (e: { error: string }) => void }) => {
        spoken.push(u.text);
        busy = true;
        setTimeout(() => (error ? u.onerror?.({ error }) : u.onend?.()), 5);
      }),
    };
    class Utterance {
      text: string;
      volume = 1;
      rate = 1;
      onend?: () => void;
      onerror?: (e: { error: string }) => void;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.assign(globalThis, {
      window: { speechSynthesis: synth, SpeechSynthesisUtterance: Utterance },
      SpeechSynthesisUtterance: Utterance,
    });
    (globalThis.window as unknown as Record<string, unknown>).speechSynthesis = synth;
    return { synth, spoken };
  }

  it("says when the device will not speak, instead of racing ahead silently", async () => {
    vi.resetModules();
    fakeVoice("not-allowed");
    const { speakSentence } = await import("./speech");
    const done = vi.fn();
    const blocked = vi.fn();
    speakSentence("Hello there.", { rate: 1, volume: 1, voiceName: "" }, done, blocked);
    await new Promise((r) => setTimeout(r, 30));
    expect(blocked).toHaveBeenCalledOnce();
    expect(done).not.toHaveBeenCalled();
  });

  it("does not cancel and speak in the same moment", async () => {
    vi.resetModules();
    const { synth, spoken } = fakeVoice();
    const { speakSentence } = await import("./speech");
    speakSentence("One.", { rate: 1, volume: 1, voiceName: "" }, () => {});
    await new Promise((r) => setTimeout(r, 1));
    speakSentence("Two.", { rate: 1, volume: 1, voiceName: "" }, () => {});
    expect(synth.cancel).toHaveBeenCalledOnce();
    expect(spoken).toEqual(["One."]);
    await new Promise((r) => setTimeout(r, 120));
    expect(spoken).toEqual(["One.", "Two."]);
  });
});

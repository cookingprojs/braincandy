import { describe, expect, it } from "vitest";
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

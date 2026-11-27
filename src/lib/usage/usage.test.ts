import { describe, expect, it } from "vitest";
import { RATE_LIMITS } from "./limits";
import { allowRequest } from "./rate-limit";

describe("allowRequest", () => {
  it("allows up to the limit per minute, then blocks until the next minute", () => {
    const start = 1_000_000;
    const visitor = "203.0.113.7";
    for (let i = 0; i < RATE_LIMITS.search; i++) expect(allowRequest("search", visitor, start + i)).toBe(true);
    expect(allowRequest("search", visitor, start + 100)).toBe(false);
    expect(allowRequest("search", visitor, start + 60_000)).toBe(true);
  });

  it("counts each visitor and each kind of request separately", () => {
    const start = 5_000_000;
    for (let i = 0; i < RATE_LIMITS.search; i++) allowRequest("search", "198.51.100.1", start);
    expect(allowRequest("search", "198.51.100.1", start)).toBe(false);
    expect(allowRequest("search", "198.51.100.2", start)).toBe(true);
    expect(allowRequest("feed", "198.51.100.1", start)).toBe(true);
  });
});

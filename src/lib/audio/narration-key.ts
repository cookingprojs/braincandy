/**
 * Studio narration is recorded one sentence at a time and found by a key made from the
 * sentence's text, so the reader, the server, and the recording script always agree on which
 * clip belongs to which sentence, whatever the reading mode.
 */

/** The sentence as it is spoken: underscores (italics in Gutenberg texts) and extra spaces removed. */
export function narrationText(text: string): string {
  return text.replace(/_/g, "").replace(/\s+/g, " ").trim();
}

/** A short, stable key for a sentence (cyrb53, a 53-bit string hash, in base 36). */
export function narrationKey(text: string): string {
  const s = narrationText(text);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export const NARRATION_KEY_PATTERN = /^[0-9a-z]{4,12}$/;

/** The voice studio narration is recorded in: Kokoro-82M's "Heart" (Apache-2.0). */
export const STUDIO_VOICE = "heart";

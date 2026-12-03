/**
 * Shared sound timing and the foley ids. The sounds themselves are recordings listed in
 * `library.ts`.
 */

/** The sound of what the figures are doing in the current Candy shot. */
export type FoleyId = "hooves" | "train" | "sleigh" | "ship" | "steps" | "wings" | "heartbeat";

/** Seconds for one atmosphere to fade into the next. Long enough never to startle. */
export const CROSSFADE_SECONDS = 4;
/** Music changes more slowly still, between chapters. */
export const MUSIC_CROSSFADE_SECONDS = 6;
/** Seconds for the sound to come up after the reader turns it on. */
export const FADE_IN_SECONDS = 3;

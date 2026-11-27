/**
 * Keyboard rules shared by the reading views, so every mode reacts to keys the same way.
 */

/** Keys that scroll a page in the browser. */
export const SCROLL_KEYS = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);

/**
 * Whether a key press belongs to something else: typing in a field, a control in an open
 * panel, or the space bar pressing a focused button. Reading views ignore those keys.
 */
export function keyBelongsElsewhere(e: KeyboardEvent): boolean {
  const focused = e.target as HTMLElement | null;
  if (focused?.closest("select, input, textarea, dialog") || document.querySelector("dialog[open]")) return true;
  return (e.key === " " || e.key === "Enter") && Boolean(focused?.closest("button, a"));
}

"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `onTick` after `delayMs`, again after each change of `delayMs` or `key`, while
 * `running`. Follow-along and Perform use it to move the reading position at the reader's
 * pace; narration will move it from speech events instead.
 */
export function useTicker(running: boolean, delayMs: number, key: string, onTick: () => void): void {
  const tick = useRef(onTick);
  useEffect(() => {
    tick.current = onTick;
  });

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => tick.current(), delayMs);
    return () => clearTimeout(timer);
  }, [running, delayMs, key]);
}

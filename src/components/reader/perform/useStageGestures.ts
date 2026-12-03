"use client";

import { useRef, useState } from "react";

/**
 * Touch and mouse gestures for the Candy stage, so it needs no visible buttons:
 * - a tap pauses or resumes;
 * - a quick swipe left or right moves to the next or previous passage;
 * - a slow drag up or down adjusts a setting, one on each half of the screen.
 * The caller decides what each side adjusts; drags report a change of -1 to 1 per screen height.
 */
export type StageSide = "left" | "right";

interface Handlers {
  onTap(): void;
  onSwipe(direction: 1 | -1): void;
  /** A vertical drag. `delta` is the change since the last move, as a share of the stage height (up is positive). */
  onAdjust(side: StageSide, delta: number): void;
  onAdjustEnd(): void;
}

/** Movement under this many pixels is a tap. */
const TAP_SLOP = 10;
const SWIPE_MIN = 50;
const TAP_MAX_MS = 450;

export function useStageGestures(handlers: Handlers) {
  const start = useRef<{ x: number; y: number; t: number; side: StageSide; lastY: number } | null>(null);
  const [mode, setMode] = useState<"none" | "adjust" | "swipe">("none");
  const modeRef = useRef<"none" | "adjust" | "swipe">("none");
  const setBoth = (m: "none" | "adjust" | "swipe") => {
    modeRef.current = m;
    setMode(m);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    start.current = {
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      side: e.clientX - box.left < box.width / 2 ? "left" : "right",
      lastY: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setBoth("none");
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (modeRef.current === "none") {
      // Decide once what this gesture is: mostly vertical is an adjustment, mostly sideways a swipe.
      if (Math.abs(dy) > TAP_SLOP && Math.abs(dy) > Math.abs(dx) * 1.2) setBoth("adjust");
      else if (Math.abs(dx) > TAP_SLOP && Math.abs(dx) > Math.abs(dy)) setBoth("swipe");
    }
    if (modeRef.current === "adjust") {
      const height = e.currentTarget.getBoundingClientRect().height || 1;
      handlers.onAdjust(s.side, (s.lastY - e.clientY) / height);
      s.lastY = e.clientY;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const m = modeRef.current;
    setBoth("none");
    if (m === "adjust") return handlers.onAdjustEnd();
    if (m === "swipe" && Math.abs(dx) >= SWIPE_MIN) return handlers.onSwipe(dx < 0 ? 1 : -1);
    if (Math.abs(dx) < TAP_SLOP && Math.abs(dy) < TAP_SLOP && e.timeStamp - s.t < TAP_MAX_MS) handlers.onTap();
  };

  const onPointerCancel = () => {
    start.current = null;
    if (modeRef.current === "adjust") handlers.onAdjustEnd();
    setBoth("none");
  };

  return { mode, bind: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel } };
}

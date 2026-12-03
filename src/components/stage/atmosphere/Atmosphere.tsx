"use client";

import { useEffect, useRef } from "react";
import type { AtmosphereId } from "@/lib/scene/mapping";
import { RECIPES, stepLevel, type EffectId } from "@/lib/stage/atmosphere-recipes";
import { useReducedMotion } from "@/lib/ui/motion";
import { createEffect, EFFECT_ORDER, type Effect } from "./effects";
import styles from "./Atmosphere.module.css";

/** Frames are never drawn at more than this pixel density, to keep phones cool. */
const MAX_DPR = 2;

/**
 * The living atmosphere of a scene: rain that starts light and builds, a moon that rises,
 * stars that come out one by one, mist that drifts in, firelight that flickers. When the
 * scene changes, the old elements fade out while the new ones emerge. It draws nothing until
 * shown, pauses with the performance, stops when the tab is hidden, and with reduced motion
 * shows one still frame of the finished scene.
 */
export function Atmosphere({
  atmosphere,
  playing,
  clearSide = "right",
}: {
  atmosphere: AtmosphereId;
  playing: boolean;
  /** The side of the stage without text. */
  clearSide?: "left" | "right";
}) {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = useReducedMotion();
  // Effects and their current strengths live across renders; the target follows the scene.
  const state = useRef({
    effects: new Map<EffectId, Effect>(),
    levels: new Map<EffectId, number>(),
    target: RECIPES[atmosphere],
    clearSide,
    time: 0,
    /** Draws one frame without the loop, for a paused or reduced-motion stage. */
    still: null as (() => void) | null,
  });

  // A new scene: its elements emerge while the old ones fade, on the running loop.
  useEffect(() => {
    state.current.target = RECIPES[atmosphere];
    state.current.clearSide = clearSide;
    state.current.still?.();
  }, [atmosphere, clearSide]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const s = state.current;
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (dt: number, settle: boolean) => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      ctx.clearRect(0, 0, width, height);
      s.time += dt;
      for (const id of EFFECT_ORDER) {
        const target = s.target[id] ?? 0;
        const current = s.levels.get(id) ?? 0;
        const level = settle ? target : stepLevel(current, target, dt);
        s.levels.set(id, level);
        if (level <= 0) continue;
        let effect = s.effects.get(id);
        if (!effect) {
          effect = createEffect[id]();
          s.effects.set(id, effect);
        }
        ctx.save();
        effect.draw({ ctx, width, height, dt, time: s.time, clearSide: s.clearSide }, level);
        ctx.restore();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      draw(dt, false);
      frame = requestAnimationFrame(loop);
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reducedMotion || !playing) draw(0, reducedMotion);
    });
    observer.observe(el);

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : playing && !reducedMotion && start());

    s.still = playing && !reducedMotion ? null : () => draw(0, reducedMotion);
    if (reducedMotion) draw(0, true);
    else if (playing) start();
    else draw(0, false);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [playing, reducedMotion]);

  return <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />;
}

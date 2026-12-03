import { feel } from "@/lib/haptics";
import type { EffectId } from "@/lib/stage/atmosphere-recipes";

/**
 * The moving elements of an atmosphere, drawn on a canvas. Each effect keeps its own
 * particles and draws them at a strength from 0 (absent) to its recipe level, so rain starts
 * as a few drops and builds, the moon rises as the night deepens, and stars appear one by one.
 * Positions are in CSS pixels; `rand` is seeded per effect so a scene looks the same each time.
 */
export interface Frame {
  ctx: CanvasRenderingContext2D;
  /** Which side of the sky is free of text, for the moon. */
  clearSide: "left" | "right";
  width: number;
  height: number;
  /** Seconds since the last frame, and since the engine started. */
  dt: number;
  time: number;
}

export interface Effect {
  draw(frame: Frame, level: number): void;
}

/** A small seeded random number generator, so particles are placed the same way every time. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);

function stars(): Effect {
  const rand = seeded(11);
  const list = Array.from({ length: 140 }, () => ({
    x: rand(),
    y: rand() * 0.62,
    r: 0.5 + rand() * 1.3,
    /** The level at which this star appears, so they come out one by one. */
    at: rand(),
    phase: rand() * Math.PI * 2,
  }));
  return {
    draw({ ctx, width, height, time }, level) {
      for (const s of list) {
        const shown = clamp01((Math.min(level, 1) - s.at) * 6);
        if (shown <= 0) continue;
        ctx.globalAlpha = shown * (0.55 + 0.45 * Math.sin(time * 1.7 + s.phase));
        ctx.fillStyle = "#fff6e0";
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

function moon(): Effect {
  return {
    draw({ ctx, width, height, clearSide }, level) {
      // Rises from behind the horizon along a gentle arc as the scene emerges, on the side
      // of the sky that has no text, so it never glows behind the words.
      const t = ease(clamp01(level));
      const x = width * (clearSide === "right" ? 0.62 + 0.16 * t : 0.38 - 0.16 * t);
      const y = height * (0.78 - 0.6 * t);
      const r = Math.max(14, Math.min(width, height) * 0.045);
      const glow = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 5);
      glow.addColorStop(0, "rgba(255, 238, 200, 0.35)");
      glow.addColorStop(1, "rgba(255, 238, 200, 0)");
      ctx.globalAlpha = clamp01(level * 1.4);
      ctx.fillStyle = glow;
      ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
      ctx.fillStyle = "#fbf1d6";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      // Soft craters.
      ctx.fillStyle = "rgba(200, 186, 150, 0.35)";
      for (const [dx, dy, s] of [
        [-0.3, -0.2, 0.22],
        [0.25, 0.15, 0.16],
        [-0.05, 0.35, 0.12],
      ] as const) {
        ctx.beginPath();
        ctx.arc(x + dx * r, y + dy * r, s * r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

function clouds(): Effect {
  const rand = seeded(23);
  const list = Array.from({ length: 6 }, () => ({
    x: rand(),
    y: 0.08 + rand() * 0.3,
    w: 0.25 + rand() * 0.3,
    speed: 0.004 + rand() * 0.006,
  }));
  return {
    draw({ ctx, width, height, time }, level) {
      for (const c of list) {
        const x = (((c.x + time * c.speed) % 1.6) - 0.3) * width;
        const w = c.w * width;
        const g = ctx.createRadialGradient(x, c.y * height, 0, x, c.y * height, w / 2);
        g.addColorStop(0, `rgba(20, 24, 38, ${0.55 * clamp01(level)})`);
        g.addColorStop(1, "rgba(20, 24, 38, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, c.y * height, w / 2, w / 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

function rain(): Effect {
  const rand = seeded(37);
  const MAX = 320;
  const drops = Array.from({ length: MAX }, () => ({
    x: rand(),
    y: rand(),
    speed: 0.9 + rand() * 0.6,
    len: 10 + rand() * 14,
  }));
  return {
    draw({ ctx, width, height, dt }, level) {
      const count = Math.round(Math.min(MAX, (MAX / 1.6) * level));
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = "#b8c8e8";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const d = drops[i]!;
        d.y += d.speed * dt * 1.4;
        if (d.y > 1) {
          d.y -= 1;
          d.x = (d.x + 0.37) % 1;
        }
        const x = d.x * width;
        const y = d.y * height;
        ctx.moveTo(x, y);
        ctx.lineTo(x - d.len * 0.25, y + d.len);
      }
      ctx.stroke();
    },
  };
}

function snow(): Effect {
  const rand = seeded(41);
  const MAX = 180;
  const flakes = Array.from({ length: MAX }, () => ({
    x: rand(),
    y: rand(),
    r: 1 + rand() * 2.2,
    speed: 0.05 + rand() * 0.07,
    phase: rand() * 6,
  }));
  return {
    draw({ ctx, width, height, dt, time }, level) {
      const count = Math.round(MAX * Math.min(1, level));
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#f4f7ff";
      for (let i = 0; i < count; i++) {
        const f = flakes[i]!;
        f.y += f.speed * dt;
        if (f.y > 1) f.y -= 1;
        const x = (f.x + Math.sin(time * 0.6 + f.phase) * 0.015) * width;
        ctx.beginPath();
        ctx.arc(x, f.y * height, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

function fog(): Effect {
  const rand = seeded(53);
  const banks = Array.from({ length: 7 }, () => ({
    x: rand(),
    y: 0.45 + rand() * 0.5,
    w: 0.5 + rand() * 0.6,
    speed: 0.006 + rand() * 0.01,
  }));
  return {
    draw({ ctx, width, height, time }, level) {
      for (const b of banks) {
        const x = (((b.x + time * b.speed) % 1.8) - 0.4) * width;
        const y = b.y * height;
        const w = b.w * width;
        const g = ctx.createRadialGradient(x, y, 0, x, y, w / 2);
        g.addColorStop(0, `rgba(200, 208, 222, ${0.22 * Math.min(1, level)})`);
        g.addColorStop(1, "rgba(200, 208, 222, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(x, y, w / 2, w / 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

function lightning(): Effect {
  const rand = seeded(61);
  let next = 3;
  let flash = 0;
  let bolt: Array<[number, number]> = [];
  return {
    draw({ ctx, width, height, dt, time }, level) {
      // Only once the storm has built up.
      if (level < 0.6) return;
      if (time > next) {
        flash = 1;
        // The thunder follows the flash, and the phone rumbles with it.
        setTimeout(() => feel("thunder"), 600);
        next = time + 4 + rand() * 6;
        let x = 0.2 + rand() * 0.6;
        bolt = [[x, 0]];
        for (let y = 0.08; y < 0.6; y += 0.06 + rand() * 0.05) {
          x += (rand() - 0.5) * 0.08;
          bolt.push([x, y]);
        }
      }
      if (flash <= 0) return;
      ctx.globalAlpha = flash * 0.35;
      ctx.fillStyle = "#dfe8ff";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = flash;
      ctx.strokeStyle = "#f4f7ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      bolt.forEach(([bx, by], i) =>
        i === 0 ? ctx.moveTo(bx * width, by * height) : ctx.lineTo(bx * width, by * height),
      );
      ctx.stroke();
      flash = Math.max(0, flash - dt * 3);
    },
  };
}

function waves(): Effect {
  return {
    draw({ ctx, width, height, time }, level) {
      const bands = 4;
      for (let b = 0; b < bands; b++) {
        const base = height * (0.72 + b * 0.07);
        const amp = 6 + b * 3;
        ctx.globalAlpha = clamp01(level) * (0.25 + b * 0.12);
        ctx.fillStyle = b % 2 ? "#1d4a66" : "#2a5d7d";
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 12) {
          ctx.lineTo(x, base + Math.sin(x / (90 + b * 20) + time * (0.8 + b * 0.3)) * amp);
        }
        ctx.lineTo(width, height);
        ctx.fill();
      }
    },
  };
}

function fireflies(): Effect {
  const rand = seeded(71);
  const flies = Array.from({ length: 26 }, () => ({
    x: rand(),
    y: 0.45 + rand() * 0.45,
    phase: rand() * 6,
    at: rand(),
  }));
  return {
    draw({ ctx, width, height, time }, level) {
      for (const f of flies) {
        if (f.at > level) continue;
        const x = (f.x + Math.sin(time * 0.3 + f.phase) * 0.03) * width;
        const y = (f.y + Math.cos(time * 0.4 + f.phase) * 0.02) * height;
        const pulse = 0.4 + 0.6 * Math.max(0, Math.sin(time * 2 + f.phase));
        const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
        g.addColorStop(0, `rgba(255, 232, 120, ${pulse})`);
        g.addColorStop(1, "rgba(255, 232, 120, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(x - 9, y - 9, 18, 18);
      }
    },
  };
}

function embers(): Effect {
  const rand = seeded(83);
  const sparks = Array.from({ length: 60 }, () => ({
    x: 0.3 + rand() * 0.4,
    y: rand(),
    speed: 0.08 + rand() * 0.12,
    phase: rand() * 6,
  }));
  return {
    draw({ ctx, width, height, dt, time }, level) {
      // A warm glow from below, flickering like firelight.
      const flicker = 0.85 + 0.15 * Math.sin(time * 9) * Math.sin(time * 5.3);
      const g = ctx.createRadialGradient(width / 2, height, 0, width / 2, height, height * 0.8);
      g.addColorStop(0, `rgba(255, 140, 60, ${0.35 * clamp01(level) * flicker})`);
      g.addColorStop(1, "rgba(255, 140, 60, 0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      const count = Math.round(sparks.length * clamp01(level));
      ctx.fillStyle = "#ffb15c";
      for (let i = 0; i < count; i++) {
        const s = sparks[i]!;
        s.y -= s.speed * dt;
        if (s.y < 0.35) s.y = 1;
        ctx.globalAlpha = clamp01((s.y - 0.35) * 2);
        ctx.beginPath();
        ctx.arc((s.x + Math.sin(time + s.phase) * 0.02) * width, s.y * height, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
}

function leaves(): Effect {
  const rand = seeded(97);
  const list = Array.from({ length: 18 }, () => ({
    x: rand(),
    y: rand(),
    speed: 0.04 + rand() * 0.05,
    spin: rand() * 6,
  }));
  return {
    draw({ ctx, width, height, dt, time }, level) {
      const count = Math.round(list.length * clamp01(level));
      ctx.fillStyle = "#c9733a";
      for (let i = 0; i < count; i++) {
        const l = list[i]!;
        l.y += l.speed * dt;
        l.x += l.speed * dt * 0.6;
        if (l.y > 1) {
          l.y = 0;
          l.x = rand();
        }
        ctx.globalAlpha = 0.8;
        ctx.save();
        ctx.translate((l.x % 1) * width, l.y * height);
        ctx.rotate(time * 1.5 + l.spin);
        ctx.beginPath();
        ctx.ellipse(0, 0, 5, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    },
  };
}

/** Builds a fresh effect. Draw order is back to front. */
export const EFFECT_ORDER: EffectId[] = [
  "stars",
  "moon",
  "clouds",
  "fog",
  "waves",
  "fireflies",
  "leaves",
  "snow",
  "rain",
  "embers",
  "lightning",
];

export const createEffect: Record<EffectId, () => Effect> = {
  stars,
  moon,
  clouds,
  rain,
  snow,
  fog,
  lightning,
  waves,
  fireflies,
  embers,
  leaves,
};

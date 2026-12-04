"use client";

import type { AtmosphereId } from "@/lib/scene/mapping";
import { VARIANT_COUNT, VariantLayers } from "./BackdropVariants";
import { KidsDecor } from "./KidsDecor";
import { CastleHall, Church, Market, Street } from "./PlaceLayers";
import { HolidayEdges } from "@/components/holidays/HolidayEdges";
import { useLook } from "@/lib/themes/use-look";
import { HolidayDecor } from "./HolidayDecor";
import { KindSet } from "./KindSet";
import { StageCreatures } from "./StageCreatures";
import type { BookKind } from "@/lib/scene/character";
import { stageCreatures } from "@/lib/stage/creatures";
import styles from "./SceneBackdrop.module.css";

/**
 * Illustrated scene backgrounds, drawn in code in the BrainCandy line style. Each setting
 * from the scene engine has its own composition with layers that move at different speeds,
 * so a slow camera move gives depth. Weather (rain, snow, mist) is animated with CSS and
 * stops under reduced motion.
 */
interface SceneBackdropProps {
  atmosphere: AtmosphereId;
  /** Accent colour for the signature detail (moon, lamp, fire). */
  accent: string;
  camera: "push" | "pan" | "drift";
  playing: boolean;
  /**
   * Draw the sky (moon, stars) and weather here. Perform turns this off because its living
   * atmosphere layer draws them and lets them emerge over time.
   */
  sky?: boolean;
  /**
   * Which of the atmosphere's places to draw (see BackdropVariants). Callers pass a number
   * derived from the book and chapter, so each book has its own look and keeps it.
   */
  variant?: number;
  /** Holiday decorations, only where they fit (Candy's night scenes in dark books), never in trailers. */
  holiday?: boolean;
  /** The Candy stage (not a trailer): holidays other than Kiroween dress its cozy and night scenes. */
  holidayStage?: boolean;
  /** A kids' book: the same scene in bright picture-book colours under a sunny sky. */
  kids?: boolean;
  /** A business or self-help book plays in its own set (an office, a sunrise) instead of a story's scene. */
  kind?: BookKind;
  /**
   * The Candy stage's creatures (see `stageCreatures`): a dark book's full cast for the setting,
   * one touch in the Kiroween look. `dread` when the passage is full of it.
   */
  creatures?: { dark: boolean; dread: boolean };
}

const SKIES: Record<AtmosphereId, [string, string]> = {
  none: ["#0c0f1c", "#232a46"],
  night: ["#070914", "#1e2547"],
  rain: ["#0b0f17", "#2a3446"],
  storm: ["#06070c", "#252b3a"],
  snow: ["#1a2233", "#5d6f8c"],
  fog: ["#151a22", "#4b5566"],
  forest: ["#0a140f", "#2a4232"],
  ocean: ["#06121c", "#1f4560"],
  mountains: ["#0f1526", "#3f5070"],
  hearth: ["#1a0d08", "#4a2414"],
  graveyard: ["#0a0812", "#2c2440"],
  church: ["#120f1c", "#2a2238"],
  street: ["#0a0d1a", "#2a3150"],
  castle: ["#100e16", "#24202e"],
  market: ["#1a2a48", "#6a5a6a"],
};

function Moon({ accent }: { accent: string }) {
  return (
    <g className={`${styles.far} ${styles.sky}`}>
      <circle cx="78" cy="20" r="7" fill={accent} opacity="0.9" />
      <circle cx="78" cy="20" r="14" fill={accent} opacity="0.12" />
    </g>
  );
}

function Stars() {
  const points = [
    [10, 8],
    [22, 15],
    [35, 6],
    [48, 18],
    [60, 9],
    [90, 12],
    [15, 26],
    [42, 28],
    [68, 30],
  ];
  return (
    <g className={`${styles.far} ${styles.sky}`}>
      {points.map(([x, y], i) => (
        <circle key={i} className={styles.star} cx={x} cy={y} r="0.6" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </g>
  );
}

function Hills({ fill, y, className }: { fill: string; y: number; className?: string }) {
  return <path className={className} fill={fill} d={`M0 ${y}c15-6 25 2 40-2s30-8 45-3 15 4 15 4V100H0z`} />;
}

function Trees({ fill, y, className, count = 7 }: { fill: string; y: number; className?: string; count?: number }) {
  return (
    <g className={className} fill={fill}>
      {Array.from({ length: count }, (_, i) => {
        const x = (i * 100) / (count - 1);
        const h = 18 + ((i * 7) % 10);
        return <path key={i} d={`M${x} ${y - h}l-5 ${h * 0.55}h3l-4 ${h * 0.45}h12l-4-${h * 0.45}h3z`} />;
      })}
      <rect x="0" y={y} width="100" height={100 - y} />
    </g>
  );
}

function Layers({ atmosphere, accent }: { atmosphere: AtmosphereId; accent: string }) {
  switch (atmosphere) {
    case "ocean":
      return (
        <>
          <Moon accent={accent} />
          <path className={styles.mid} fill="#0c2638" d="M0 62h100v38H0z" />
          <path className={styles.mid} fill="none" stroke={accent} strokeWidth="0.4" opacity="0.5" d="M62 62h30" />
          <path className={styles.near} fill="#081a28" d="M0 70c10-3 15 3 25 0s15-3 25 0 15 3 25 0 15-3 25 0v30H0z" />
          <path className={styles.mid} fill="#04101a" d="M20 62l4-10h1v10zm6 0l2-6 4 6zm-9 0h16l-2 3H19z" />
        </>
      );
    case "forest":
      return (
        <>
          <path className={styles.far} fill={accent} opacity="0.08" d="M55 0l-12 100h8L62 0z" />
          <Trees className={styles.far} fill="#1b3024" y={60} count={9} />
          <Trees className={styles.mid} fill="#11201a" y={72} count={6} />
          <Trees className={styles.near} fill="#08120d" y={86} count={5} />
        </>
      );
    case "mountains":
    case "snow":
      return (
        <>
          {atmosphere === "snow" ? null : <Moon accent={accent} />}
          <path className={styles.far} fill="#3a4866" d="M0 60l18-24 12 14 16-26 18 22 10-10 26 24v40H0z" />
          <path className={styles.far} fill="#dfe8f5" opacity="0.7" d="M46 24l-6 9 4-1 2 3 3-4 3 2z" />
          <path className={styles.mid} fill="#273452" d="M0 74l22-18 18 12 20-16 22 14 18-8v42H0z" />
          {atmosphere === "snow" ? <Trees className={styles.near} fill="#151d2e" y={88} count={6} /> : null}
          {atmosphere === "snow" ? (
            <path className={styles.near} fill="#e8eef7" opacity="0.85" d="M0 92c20-3 40 2 60-1s30 2 40 0v9H0z" />
          ) : null}
        </>
      );
    case "hearth":
      return (
        <>
          <rect
            className={styles.far}
            x="10"
            y="18"
            width="22"
            height="28"
            rx="1"
            fill="#1d2440"
            stroke="#5a3a24"
            strokeWidth="1.2"
          />
          <path className={styles.far} stroke="#5a3a24" strokeWidth="0.8" d="M21 18v28M10 32h22" />
          <path className={styles.mid} fill="#2a160d" d="M48 40h40v48H48z" />
          <path className={styles.mid} fill="#120a06" d="M56 54h24v34H56z" />
          {/* Fire is always warm, whatever the genre accent. */}
          <path
            className={`${styles.mid} ${styles.flame}`}
            fill="#ff8a2b"
            d="M68 86c-5-1-6-6-2-10 0 2 2 3 2 3 0-4 2-6 3-9 3 4 4 8 2 13 1-2-1-3-1-3 0 4-1 5-4 6z"
          />
          <path
            className={`${styles.mid} ${styles.flame}`}
            fill="#ffd36b"
            d="M68 86c-2-1-2-4 0-6 0 2 2 2 2 4 0 1-1 2-2 2z"
          />
          <ellipse className={styles.mid} cx="68" cy="88" rx="24" ry="5" fill="#ff8a2b" opacity="0.15" />
          <rect className={styles.near} x="0" y="88" width="100" height="12" fill="#1a0f09" />
        </>
      );
    case "graveyard":
      return (
        <>
          <Moon accent={accent} />
          <Hills className={styles.far} fill="#1a1628" y={66} />
          <path
            className={styles.mid}
            fill="none"
            stroke="#120f1c"
            strokeWidth="1.6"
            d="M82 80V56m0 8l-8-8m8 4l7-9m-7 17l-5-3"
          />
          <g className={styles.mid} fill="#221d33">
            <path d="M18 84v-10a5 5 0 0 1 10 0v10zM38 86v-8a4 4 0 0 1 8 0v8zM56 85v-11h8v11zM58 71h4v-4h-1v4" />
          </g>
          <rect className={styles.near} x="0" y="85" width="100" height="15" fill="#0d0b16" />
        </>
      );
    case "church":
      return <Church accent={accent} />;
    case "street":
      return <Street accent={accent} />;
    case "castle":
      return <CastleHall accent={accent} />;
    case "market":
      return <Market accent={accent} />;
    case "rain":
    case "storm":
      return (
        <>
          <path
            className={styles.far}
            fill="#1c2230"
            opacity="0.9"
            d="M0 18c10-8 22-6 28 0 8-8 24-6 30 2 10-6 26-4 42 4V0H0z"
          />
          <g className={styles.mid} fill="#222a3b" stroke="#36405a" strokeWidth="0.35">
            <path d="M0 58h14V40h10v18h8V30h16v28h6V44h12v14h10V36h14v22h10v42H0z" />
          </g>
          <g className={styles.mid} fill={accent} opacity="0.8">
            <rect x="18" y="46" width="2" height="2" />
            <rect x="38" y="36" width="2" height="2" />
            <rect x="70" y="42" width="2" height="2" />
          </g>
          <path className={styles.near} stroke="#2a3244" strokeWidth="1.2" d="M86 92V62m0 0h6" />
          <circle className={styles.near} cx="92" cy="63" r="2" fill={accent} opacity="0.8" />
          <rect className={styles.near} x="0" y="90" width="100" height="10" fill="#0b0f17" />
        </>
      );
    case "fog":
      return (
        <>
          <Trees className={styles.far} fill="#5a6474" y={66} count={8} />
          <Trees className={styles.mid} fill="#3a4250" y={78} count={6} />
          <rect className={styles.near} x="0" y="88" width="100" height="12" fill="#262c36" />
        </>
      );
    default:
      return (
        <>
          <Stars />
          <Moon accent={accent} />
          <Hills className={styles.far} fill="#161b33" y={68} />
          <Hills className={styles.mid} fill="#0e1226" y={80} />
        </>
      );
  }
}

/** Weather drawn above the scene. Rain and snow fall; mist drifts; lightning flickers gently. */
function Weather({ atmosphere }: { atmosphere: AtmosphereId }) {
  if (atmosphere === "rain" || atmosphere === "storm") {
    return (
      <div className={styles.rain} aria-hidden="true">
        {atmosphere === "storm" ? <div className={styles.lightning} /> : null}
      </div>
    );
  }
  if (atmosphere === "snow") return <div className={styles.snow} aria-hidden="true" />;
  if (atmosphere === "fog" || atmosphere === "graveyard" || atmosphere === "mountains") {
    return <div className={styles.mist} aria-hidden="true" />;
  }
  return null;
}

/** Scenes the other holidays dress: snowy, by the fire, a night sky. */
const FESTIVE = new Set<AtmosphereId>(["snow", "hearth", "night", "mountains", "street", "castle", "market"]);

/** Kids' books play under a bright sky, top to horizon. */
const KIDS_SKY: [string, string] = ["#6ec6ff", "#ffe9a8"];

export function SceneBackdrop({
  atmosphere,
  accent,
  camera,
  playing,
  sky = true,
  variant = 0,
  holiday = false,
  holidayStage = false,
  kids = false,
  kind = "story",
  creatures,
}: SceneBackdropProps) {
  const place = Math.abs(Math.floor(variant)) % VARIANT_COUNT[atmosphere];
  const look = useLook();
  const festive = holidayStage && FESTIVE.has(atmosphere);
  const [top, bottom] = kids ? KIDS_SKY : SKIES[atmosphere];
  const set = !kids && kind !== "story" ? kind : null;
  const cast =
    creatures && !set
      ? stageCreatures(atmosphere, { ...creatures, kiroween: look === "kiroween", kids }).creatures
      : [];
  return (
    <div
      className={`${styles.backdrop} ${styles[camera]} ${playing ? styles.playing : ""} ${kids ? styles.kids : ""}`}
      style={{ background: `linear-gradient(${top}, ${bottom})` }}
      aria-hidden="true"
    >
      <svg
        className={`${styles.scene} ${sky ? "" : styles.noSky}`}
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMax slice"
      >
        {place === 0 ? (
          <Layers atmosphere={atmosphere} accent={accent} />
        ) : (
          <VariantLayers atmosphere={atmosphere} accent={accent} variant={place} />
        )}
      </svg>
      {sky && !kids ? <Weather atmosphere={atmosphere} /> : null}
      {holiday && !kids && look === "kiroween" ? <HolidayDecor /> : null}
      {/* Other holidays dress cozy and night scenes (snow, a fire, a starry night). */}
      {festive && look !== "kiroween" && look !== "everyday" && sky ? <HolidayEdges look={look} stage /> : null}
      {kids ? <KidsDecor playing={playing} atmosphere={atmosphere} /> : null}
      {set ? <KindSet kind={set} playing={playing} /> : null}
      {cast.length ? <StageCreatures cast={cast} playing={playing} /> : null}
    </div>
  );
}

import type { PerformanceSpec } from "@/lib/scene/mapping";
import { Figure } from "./theatre/Figure";
import { Accent, Boat, Fire, ItemTable, SetPiece } from "./theatre/Props";
import { PetBesideCast } from "./theatre/Pets";
import styles from "./theatre/theatre.module.css";

/**
 * The stick-figure theatre. The cast acts out the scene the engine chose: walking, writing a
 * letter, kneeling in prayer, embracing, sailing, sleeping, and more. Faces and posture show
 * the emotion. Each performance has one small coloured detail (a floating heart, a candle, a
 * red umbrella), the BrainCandy illustration signature. Used in trailers and on the Perform
 * stage.
 *
 * The scene decides how many figures appear. `maxFigures` only reflects how much room the
 * stage has; figures move closer together as their number grows.
 */
const DEFAULT_MAX_FIGURES = 6;
/** Width of the stage (in viewBox units) that the cast spreads across. */
const CAST_WIDTH = 70;

/** Actions performed sitting down. */
const SEATED = new Set(["sit", "read", "write", "warm", "sail", "eat"]);

export function isSeated(action: PerformanceSpec["action"]): boolean {
  return SEATED.has(action);
}

/** Pairs face each other for these actions; everyone else faces the way the scene moves. */
const FACE_TO_FACE = new Set(["talk", "embrace", "fight", "dance", "gather"]);

/** How far apart figures stand. Embracing figures stand close enough to meet. */
function spacingFor(action: PerformanceSpec["action"], count: number): number {
  if (action === "embrace") return 9;
  if (action === "fight") return 15;
  return Math.min(14, CAST_WIDTH / count);
}

interface StickFiguresProps {
  performance: PerformanceSpec;
  playing: boolean;
  ink: string;
  accentColor: string;
  /** How many figures fit on this stage. */
  maxFigures?: number;
  /** Outdoors there is no table for things; they sit on the ground. */
  outdoors?: boolean;
}

export function StickFigures({
  performance,
  playing,
  ink,
  accentColor,
  maxFigures = DEFAULT_MAX_FIGURES,
  outdoors = false,
}: StickFiguresProps) {
  const { action } = performance;
  const emotion = performance.emotion ?? "neutral";
  const count = Math.max(1, Math.min(maxFigures, performance.figures));
  const spacing = spacingFor(action, count);
  // Writers sit to the left of their desk, sleepers lie to the left of their pillow.
  const centre = action === "write" ? 42 : action === "sleep" ? 38 : 50;
  const start = centre - ((count - 1) * spacing) / 2;
  const end = start + (count - 1) * spacing;
  const cast = Array.from({ length: count }, (_, i) => {
    const facing: 1 | -1 = FACE_TO_FACE.has(action) && i % 2 === 1 ? -1 : 1;
    return (
      <Figure
        key={i}
        x={start + i * spacing}
        facing={facing}
        action={action}
        emotion={emotion}
        delay={i * 0.37}
        bundle={i === 0 && performance.bundle === true}
      />
    );
  });

  return (
    <svg
      className={`${styles.stage} ${styles[performance.format]} ${playing ? styles.playing : ""}`}
      viewBox="0 0 100 44"
      style={{ "--ink": ink, "--accent": accentColor } as React.CSSProperties}
      aria-hidden="true"
    >
      <SetPiece action={action} start={start} end={end} />
      {performance.items?.length ? (
        <ItemTable items={performance.items} start={start} end={end} action={action} outdoors={outdoors} />
      ) : null}
      <g className={`${styles.travel} ${styles[`travel-${action}`] ?? ""}`}>
        {action === "sail" ? (
          <g className={styles.rock}>
            <Boat start={start} end={end} />
            {cast}
          </g>
        ) : (
          cast
        )}
        {performance.pet ? (
          <PetBesideCast pet={performance.pet} action={action} start={start} end={end} ground={40} />
        ) : null}
        {performance.accent ? <Accent accent={performance.accent} x={start} action={action} /> : null}
      </g>
      {action === "warm" ? <Fire x={end + 10} /> : null}
    </svg>
  );
}

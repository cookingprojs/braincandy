import type { AccentId, PerformanceAction, PerformanceSpec } from "@/lib/scene/mapping";
import styles from "./StickFigures.module.css";

/**
 * The stick-figure theatre. Figures act out the scene the engine detected: walking, running,
 * sitting, talking, waiting under an umbrella, looking up at the stars. Each performance has
 * one small coloured detail (a red umbrella, a floating heart, a lantern), the BrainCandy
 * illustration signature. Used in trailers and on the Perform stage.
 *
 * The scene decides how many figures appear. `maxFigures` only reflects how much room the
 * stage has; figures move closer together as their number grows.
 */
const DEFAULT_MAX_FIGURES = 6;
/** Width of the stage (in viewBox units) that the cast spreads across. */
const CAST_WIDTH = 84;

/** Actions performed sitting down, which also get a bench or floor line. */
const SEATED: ReadonlySet<PerformanceAction> = new Set(["sit", "wait", "warm", "read", "mourn"]);

export function isSeated(action: PerformanceAction): boolean {
  return SEATED.has(action);
}

function Accent({ accent, x }: { accent: AccentId; x: number }) {
  switch (accent) {
    case "heart":
      return <path className={`${styles.accent} ${styles.heart}`} d={`M${x} 18c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z`} />;
    case "umbrella":
      return (
        <g className={styles.accent}>
          <path d={`M${x - 8} 16a8 6 0 0 1 16 0z`} />
          <path className={styles.handle} d={`M${x} 16v12`} />
        </g>
      );
    case "lantern":
    case "candle":
    case "flame":
      return (
        <g className={`${styles.accent} ${styles.glow}`}>
          <circle cx={x + 6} cy="30" r="2.2" />
          <circle cx={x + 6} cy="30" r="5" opacity="0.25" />
        </g>
      );
    case "bird":
      return <path className={`${styles.accentLine} ${styles.bird}`} d={`M${x + 10} 6q3-3 6 0q3-3 6 0`} />;
    case "leaf":
      return <path className={`${styles.accent} ${styles.leafFall}`} d={`M${x + 12} 4c4 0 6 3 6 6-4 0-6-3-6-6z`} />;
    case "moon":
      return <circle className={`${styles.accent} ${styles.glow}`} cx={x + 14} cy="6" r="3" />;
  }
}

/** One figure. Limbs are separate lines so each action can move them. */
function Figure({ x, action, facing }: { x: number; action: PerformanceAction; facing: 1 | -1 }) {
  const sitting = isSeated(action);
  const bodyTop = sitting ? 24 : 20;
  const hip = sitting ? 34 : 32;
  return (
    <g
      className={`${styles.figure} ${styles[action]}`}
      transform={`translate(${x} 0) scale(${facing} 1)`}
      style={{ transformOrigin: `${x}px 40px` }}
    >
      <circle className={styles.head} cx="0" cy={bodyTop - 4} r="3.4" />
      <path className={styles.line} d={`M0 ${bodyTop}V${hip}`} />
      <path className={`${styles.line} ${styles.armBack}`} d={`M0 ${bodyTop + 3}l-4 6`} />
      <path className={`${styles.line} ${styles.armFront}`} d={`M0 ${bodyTop + 3}l4 6`} />
      {sitting ? (
        <>
          <path className={`${styles.line} ${styles.legFront}`} d={`M0 ${hip}h6v6`} />
          <path className={`${styles.line} ${styles.legBack}`} d={`M0 ${hip}h5v6`} />
        </>
      ) : (
        <>
          <path className={`${styles.line} ${styles.legBack}`} d={`M0 ${hip}l-3 8`} />
          <path className={`${styles.line} ${styles.legFront}`} d={`M0 ${hip}l3 8`} />
        </>
      )}
      {action === "read" ? <path className={styles.book} d={`M3 ${bodyTop + 7}h6v4H3z`} /> : null}
    </g>
  );
}

interface StickFiguresProps {
  performance: PerformanceSpec;
  playing: boolean;
  ink: string;
  accentColor: string;
  /** How many figures fit on this stage. */
  maxFigures?: number;
}

export function StickFigures({
  performance,
  playing,
  ink,
  accentColor,
  maxFigures = DEFAULT_MAX_FIGURES,
}: StickFiguresProps) {
  const count = Math.max(1, Math.min(maxFigures, performance.figures));
  const spacing = Math.min(14, CAST_WIDTH / count);
  const start = 50 - ((count - 1) * spacing) / 2;
  const sitting = isSeated(performance.action);
  return (
    <svg
      className={`${styles.stage} ${styles[performance.format]} ${playing ? styles.playing : ""}`}
      viewBox="0 0 100 44"
      style={{ "--ink": ink, "--accent": accentColor } as React.CSSProperties}
      aria-hidden="true"
    >
      {sitting ? <path className={styles.prop} d={`M${start - 8} 40h${(count - 1) * spacing + 22}`} /> : null}
      <g className={styles.travel}>
        {Array.from({ length: count }, (_, i) => {
          // Talking figures face each other; everyone else faces the way they move.
          const facing: 1 | -1 = performance.action === "talk" && i % 2 === 1 ? -1 : 1;
          return <Figure key={i} x={start + i * spacing} action={performance.action} facing={facing} />;
        })}
        {performance.accent ? <Accent accent={performance.accent} x={start} /> : null}
      </g>
    </svg>
  );
}

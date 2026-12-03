import type { Emotion, PerformanceAction } from "@/lib/scene/mapping";
import styles from "./theatre.module.css";

/**
 * One stick figure with real joints: shoulders, elbows, hips, and knees, plus a head with a
 * face. Each joint's angle is a CSS custom property, so an action (walking, writing, kneeling)
 * is a set of keyframes over those angles, and an emotion (fear, sorrow, joy) is a second
 * layer that changes the face, the head, and the posture. Drawn in local units with the feet
 * at the origin; the theatre places and mirrors it.
 */

/** Lengths in stage units. Feet at y = 0, hips at -10, neck at -19. */
const HIP = -10;
const SHOULDER = -18;
const NECK = -19;
const THIGH = 5;
const SHIN = 5;
const UPPER_ARM = 4.5;
const FOREARM = 4;

function Limb({
  upper,
  lower,
  upperLength,
  lowerLength,
  back,
}: {
  upper: string;
  lower: string;
  upperLength: number;
  lowerLength: number;
  back?: boolean;
}) {
  return (
    <g className={`${styles.joint} ${styles[upper]}`}>
      <path className={back ? styles.limbBack : styles.limb} d={`M0 0V${upperLength}`} />
      <g transform={`translate(0 ${upperLength})`}>
        <g className={`${styles.joint} ${styles[lower]}`}>
          <path className={back ? styles.limbBack : styles.limb} d={`M0 0V${lowerLength}`} />
        </g>
      </g>
    </g>
  );
}

/** The face changes with the emotion. Eyes blink now and then. */
function Face({ emotion, asleep }: { emotion: Emotion; asleep: boolean }) {
  const eyes = asleep ? (
    <path className={styles.feature} d="M-1.5 -3.8h1M0.5 -3.8h1" />
  ) : (
    <g className={styles.eyes}>
      <circle className={styles.eye} cx="-0.9" cy="-3.8" r="0.42" />
      <circle className={styles.eye} cx="0.9" cy="-3.8" r="0.42" />
    </g>
  );
  let mouth: React.ReactNode;
  let brows: React.ReactNode = null;
  switch (emotion) {
    case "joy":
    case "love":
      mouth = <path className={styles.feature} d="M-1.2 -2.3q1.2 1.1 2.4 0" />;
      break;
    case "calm":
      mouth = <path className={styles.feature} d="M-0.9 -2.2q0.9 0.5 1.8 0" />;
      break;
    case "sorrow":
      mouth = <path className={styles.feature} d="M-1.1 -1.6q1.1 -0.9 2.2 0" />;
      brows = <path className={styles.feature} d="M-1.6 -4.9l1.1 0.4M1.6 -4.9l-1.1 0.4" />;
      break;
    case "fear":
      mouth = <ellipse className={styles.feature} cx="0" cy="-1.9" rx="0.55" ry="0.75" />;
      brows = <path className={styles.feature} d="M-1.5 -5.1q0.6 -0.4 1.1 0M0.4 -5.1q0.6 -0.4 1.1 0" />;
      break;
    case "anger":
      mouth = <path className={styles.feature} d="M-1 -1.9h2" />;
      brows = <path className={styles.feature} d="M-1.6 -5.2l1.2 0.7M1.6 -5.2l-1.2 0.7" />;
      break;
    case "wonder":
      mouth = <circle className={styles.feature} cx="0" cy="-2" r="0.6" />;
      brows = <path className={styles.feature} d="M-1.5 -5.2q0.6 -0.5 1.1 0M0.4 -5.2q0.6 -0.5 1.1 0" />;
      break;
    default:
      mouth = <path className={styles.feature} d="M-0.8 -2.1h1.6" />;
  }
  return (
    <g className={styles.face}>
      {eyes}
      {brows}
      {mouth}
      {emotion === "sorrow" && !asleep ? <circle className={styles.tear} cx="1.2" cy="-3" r="0.35" /> : null}
    </g>
  );
}

/**
 * The old cartoon traveller's bundle: a stick resting on the shoulder, held in front, with
 * a red polka-dot handkerchief knotted at the far end, bobbing as they walk.
 */
function Bundle() {
  return (
    <g className={styles.bundle}>
      <path d={`M3.6 ${SHOULDER + 5}L-8 ${SHOULDER - 6}`} stroke="#9a6a3a" strokeWidth="0.9" strokeLinecap="round" />
      <g transform={`translate(-8.6 ${SHOULDER - 4})`}>
        <path d="M0 -2.6q-3 .2-3.2 2.8q0 2.6 3.2 2.6q3.2 0 3.2-2.6q-.2-2.6-3.2-2.8z" fill="#d9332b" />
        <path d="M-.8 -2.6l.8-1.4.8 1.4" fill="#b8261f" />
        <circle cx="-1.3" cy="0" r="0.45" fill="#fff" />
        <circle cx="1" cy="-0.9" r="0.4" fill="#fff" />
        <circle cx="0.9" cy="1.3" r="0.45" fill="#fff" />
        <circle cx="-0.6" cy="1.9" r="0.35" fill="#fff" />
      </g>
    </g>
  );
}

interface FigureProps {
  x: number;
  /** 1 faces right, -1 faces left. */
  facing: 1 | -1;
  action: PerformanceAction;
  emotion: Emotion;
  /** Offsets this figure's timing so a cast never moves in lockstep. */
  delay: number;
  /** Where the feet stand. The trailer theatre's floor is at 40. */
  ground?: number;
  /** Size relative to an ordinary figure: a giant is about 2, a child about 0.6. */
  scale?: number;
  /** Leaving home, cartoon style: a polka-dot bundle tied to a stick over the shoulder. */
  bundle?: boolean;
}

export function Figure({ x, facing, action, emotion, delay, ground = 40, scale = 1, bundle = false }: FigureProps) {
  return (
    <g transform={`translate(${x} ${ground}) scale(${facing * scale} ${scale})`}>
      <g
        className={`${styles.figure} ${styles[`act-${action}`]} ${styles[`feel-${emotion}`]}`}
        style={{ animationDelay: `${-delay}s` }}
      >
        <g className={`${styles.joint} ${styles.body}`}>
          <g className={`${styles.joint} ${styles.mood}`} style={{ animationDelay: `${-delay}s` }}>
            {/* Back limbs first, so the near ones are drawn over them. */}
            <g transform={`translate(0 ${SHOULDER})`}>
              <Limb upper="armBack" lower="foreBack" upperLength={UPPER_ARM} lowerLength={FOREARM} back />
            </g>
            <g transform={`translate(0 ${HIP})`}>
              <Limb upper="thighBack" lower="shinBack" upperLength={THIGH} lowerLength={SHIN} back />
            </g>
            <path className={styles.limb} d={`M0 ${HIP}V${NECK}`} />
            {bundle ? <Bundle /> : null}
            <g transform={`translate(0 ${HIP})`}>
              <Limb upper="thighFront" lower="shinFront" upperLength={THIGH} lowerLength={SHIN} />
            </g>
            <g transform={`translate(0 ${NECK})`}>
              <g className={`${styles.joint} ${styles.head}`}>
                <circle className={styles.skull} cx="0" cy="-3.4" r="3" />
                <Face emotion={emotion} asleep={action === "sleep"} />
              </g>
            </g>
            <g transform={`translate(0 ${SHOULDER})`}>
              <Limb upper="armFront" lower="foreFront" upperLength={UPPER_ARM} lowerLength={FOREARM} />
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

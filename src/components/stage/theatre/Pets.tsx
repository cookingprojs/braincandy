import type { PetId } from "@/lib/perform/pets";
import type { PerformanceAction } from "@/lib/scene/mapping";
import { TABLE_ON_RIGHT } from "./Props";
import styles from "./Pets.module.css";

/**
 * An animal beside the cast, drawn in a figure's own units (feet at y = 0, a figure about 25
 * tall) and facing right unless `facing` is -1. Each one has its own small life: the dog
 * wags its tail, the cat swishes its tail and blinks, the rabbit hops, the bird pecks and
 * flutters. With `moving`, the dog and cat trot and the rabbit hops along.
 */
export function Pet({
  pet,
  x,
  y = 0,
  facing = 1,
  moving = false,
  size = 1,
}: {
  pet: PetId;
  x: number;
  y?: number;
  facing?: 1 | -1;
  moving?: boolean;
  size?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${facing * size} ${size})`}>
      <g className={`${styles.pet} ${moving ? styles.moving : ""}`}>
        <Drawing pet={pet} />
      </g>
    </g>
  );
}

function Drawing({ pet }: { pet: PetId }) {
  switch (pet) {
    case "dog":
      return (
        <g className={styles.dog}>
          <path className={styles.tail} d="M-4.2 -4.6q-2-1.6-2.2-3.6" stroke="#b07a4a" strokeWidth="0.9" fill="none" />
          <g className={styles.legsBack}>
            <path d="M-3.2 -3v3M2.4 -3v3" stroke="#8a5a32" strokeWidth="0.9" />
          </g>
          <ellipse cx="-0.4" cy="-4" rx="4.2" ry="1.9" fill="#b07a4a" />
          <g className={styles.legsFront}>
            <path d="M-2.4 -3v3M3.2 -3v3" stroke="#b07a4a" strokeWidth="0.9" />
          </g>
          <g className={styles.head}>
            <circle cx="4" cy="-6.4" r="1.9" fill="#b07a4a" />
            <path d="M5.4 -6.6q1.6 .1 1.6 1q-.1.9-1.6.6z" fill="#b07a4a" />
            <circle cx="7" cy="-6.1" r="0.4" fill="#2a1a10" />
            <path d="M3.2 -7.8q-1.2 .6-1 2.8q.9-.5 1.4-1.6z" fill="#6e4422" />
            <circle cx="4.7" cy="-7" r="0.35" fill="#1a1010" />
            <path d="M3.4 -4.9h1.6" stroke="#e0453a" strokeWidth="0.5" />
          </g>
        </g>
      );
    case "cat":
      return (
        <g className={styles.cat}>
          <path
            className={styles.catTail}
            d="M-3.6 -3.4q-2.4-.6-2-3.6q.2-1.2 1-1.4"
            stroke="#e8923a"
            strokeWidth="0.8"
            fill="none"
          />
          <g className={styles.legsBack}>
            <path d="M-2.6 -2.4v2.4M1.8 -2.4v2.4" stroke="#c27424" strokeWidth="0.7" />
          </g>
          <ellipse cx="-0.4" cy="-3.2" rx="3.4" ry="1.6" fill="#e8923a" />
          <g className={styles.legsFront}>
            <path d="M-1.8 -2.4v2.4M2.6 -2.4v2.4" stroke="#e8923a" strokeWidth="0.7" />
          </g>
          <circle cx="3.2" cy="-5.2" r="1.6" fill="#e8923a" />
          <path d="M2 -6.2l.3-1.6 1 1zM3.6 -6.6l1-1.3.3 1.5z" fill="#e8923a" />
          <g className={styles.blink}>
            <circle cx="3.6" cy="-5.4" r="0.32" fill="#3a5a1a" />
            <circle cx="4.4" cy="-5.4" r="0.32" fill="#3a5a1a" />
          </g>
          <path d="M-2.4 -4.4l.6.8M-1 -4.6l.4.9M.4 -4.6l.3.9" stroke="#c27424" strokeWidth="0.35" />
        </g>
      );
    case "rabbit":
      return (
        <g className={styles.rabbit}>
          <g className={styles.ears}>
            <ellipse cx="2.4" cy="-7.6" rx="0.6" ry="2" fill="#ece6da" transform="rotate(-12 2.4 -6)" />
            <ellipse cx="3.4" cy="-7.4" rx="0.6" ry="2" fill="#ece6da" transform="rotate(10 3.4 -6)" />
            <ellipse cx="3.4" cy="-7.3" rx="0.25" ry="1.3" fill="#f2b8c8" transform="rotate(10 3.4 -6)" />
          </g>
          <ellipse cx="0" cy="-2.2" rx="2.8" ry="2.2" fill="#ece6da" />
          <circle cx="-2.6" cy="-2.6" r="0.9" fill="#ffffff" />
          <circle cx="2.6" cy="-4.4" r="1.5" fill="#ece6da" />
          <circle cx="3.2" cy="-4.6" r="0.3" fill="#2a2030" />
          <circle cx="4" cy="-4" r="0.25" fill="#f28aa8" />
          <path d="M1.4 -0.2h2" stroke="#d8d0c2" strokeWidth="0.7" strokeLinecap="round" />
        </g>
      );
    case "bird":
      return (
        <g className={styles.bird}>
          <path d="M-0.4 0v-0.8M0.4 0v-0.8" stroke="#d08a2a" strokeWidth="0.25" />
          <path d="M-1.8 -1.6q-1 .2-1.4 .8q.9 .1 1.6-.2z" fill="#3a6ab8" />
          <ellipse cx="0" cy="-1.7" rx="1.5" ry="1" fill="#4a86d8" />
          <ellipse cx="0.4" cy="-1.4" rx="0.8" ry="0.55" fill="#e0453a" />
          <g className={styles.peck}>
            <circle cx="1.1" cy="-2.6" r="0.75" fill="#4a86d8" />
            <path d="M1.8 -2.7l.7.2-.7.25z" fill="#f2b33a" />
            <circle cx="1.3" cy="-2.8" r="0.17" fill="#101018" />
          </g>
          <path className={styles.wing} d="M-0.8 -1.9q.8-1.1 1.6-.2q-.8.5-1.6.2z" fill="#2f5ea8" />
        </g>
      );
  }
}

/** Poses where a shoulder is no place for a bird: it stays on the ground beside them. */
const NO_PERCH = new Set<PerformanceAction>([
  "sit",
  "read",
  "write",
  "warm",
  "sail",
  "sleep",
  "kneel",
  "mourn",
  "fall",
  "fly",
  "climb",
  "dance",
  "fight",
  "embrace",
  "jump",
  "hide",
  "eat",
]);

/**
 * Where the pet goes for this action: the bird perches on the first figure's shoulder; the
 * others stand beside the cast on the side away from the table and the fire, looking at
 * them, or walk ahead of them on a journey. `start` and `end` are the outer figures' x;
 * `ground` is where feet stand.
 */
export function PetBesideCast({
  pet,
  action,
  start,
  end,
  scale = 1,
  ground,
}: {
  pet: PetId;
  action: PerformanceAction;
  start: number;
  end: number;
  /** The first figure's size, for the bird's perch. */
  scale?: number;
  ground: number;
}) {
  const moving = action === "walk" || action === "run";
  if (pet === "bird" && !NO_PERCH.has(action))
    return <Pet pet="bird" x={start + 1.6 * scale} y={ground - 18.6 * scale} moving={moving} size={1.3} />;
  // The bird is small: on the ground it is drawn a little larger, so it reads.
  const size = pet === "bird" ? 1.7 : 1;
  // On the move, the pet goes ahead, clear of the striding legs.
  if (moving) return <Pet pet={pet} x={end + 11} y={ground} moving size={size} />;
  const left = TABLE_ON_RIGHT.has(action) || action === "warm";
  return left ? (
    <Pet pet={pet} x={start - 7} y={ground} size={size} />
  ) : (
    <Pet pet={pet} x={end + 7} y={ground} facing={-1} size={size} />
  );
}

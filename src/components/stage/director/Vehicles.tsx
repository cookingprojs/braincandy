import type { Vehicle } from "@/lib/perform/direction";
import styles from "./director.module.css";

/**
 * Vehicles for the director's journeys, drawn in the stick-figure line style at figure scale
 * (a figure is about 25 units tall, feet at y = 0). Each vehicle says where its riders sit,
 * whether they sit or stand, and where any smoke comes from.
 */
export interface VehicleRig {
  /** Riders sit inside (a cab, a cockpit, a carriage), so the body is drawn over their legs. */
  enclosed?: boolean;
  seats: Array<{ x: number; y: number }>;
  riderPose: "sit" | "stand" | "sail";
  /** Where smoke or exhaust leaves the vehicle, if it makes any. */
  smoke?: { x: number; y: number };
  /** Riders face the way the vehicle travels, which is +x. */
}

export const RIGS: Record<Vehicle, VehicleRig> = {
  ship: {
    seats: [
      { x: -12, y: -2 },
      { x: 9, y: -2 },
      { x: -2, y: -2 },
    ],
    riderPose: "sail",
  },
  carriage: {
    seats: [
      { x: -9, y: -7 },
      { x: -2, y: -7 },
      { x: -15, y: -7 },
    ],
    riderPose: "sit",
    enclosed: true,
  },
  horse: { seats: [{ x: -1, y: -13 }], riderPose: "sit" },
  sledge: {
    seats: [
      { x: -6, y: -3 },
      { x: -12, y: -3 },
      { x: 0, y: -3 },
    ],
    riderPose: "sit",
  },
  train: {
    seats: [
      { x: -11, y: -9 },
      { x: -14, y: -9 },
      { x: -8, y: -9 },
    ],
    riderPose: "sit",
    enclosed: true,
    smoke: { x: 7, y: -26 },
  },
  balloon: {
    seats: [
      { x: -2, y: -2 },
      { x: 3, y: -2 },
      { x: 0, y: -2 },
    ],
    riderPose: "stand",
  },
  plane: { seats: [{ x: -3, y: -6 }], riderPose: "sit", enclosed: true, smoke: { x: -22, y: -8 } },
};

/** A horse or a dog: a body, a head, a tail, and four galloping legs. */
function Quadruped({ x, size = 1 }: { x: number; size?: number }) {
  return (
    <g transform={`translate(${x} 0) scale(${size})`}>
      <path className={styles.line} d="M-8 -14q8 -4 16 0M8 -14l4 -6l5 1M-8 -14q-5 0 -6 5" />
      {[
        [-6, "legA"],
        [-3, "legB"],
        [4, "legB"],
        [7, "legA"],
      ].map(([lx, cls]) => (
        <g key={lx} transform={`translate(${lx} -13.5)`}>
          <path className={`${styles.line} ${styles[cls as string]}`} d="M0 0v13.5" />
        </g>
      ))}
    </g>
  );
}

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${-r})`}>
      <g className={styles.wheel}>
        <circle className={styles.line} r={r} />
        <path className={styles.thin} d={`M${-r} 0H${r}M0 ${-r}V${r}`} />
      </g>
    </g>
  );
}

/** The vehicle body. Riders are drawn by the scene on top of it, at the rig's seats. */
export function VehicleBody({ vehicle }: { vehicle: Vehicle }) {
  switch (vehicle) {
    case "ship":
      return (
        <g>
          <path className={styles.line} d="M-24 -2H24L18 5H-18Z" />
          <path className={styles.line} d="M0 -2V-36" />
          <path className={styles.sail} d="M1.5 -34Q16 -22 1.5 -8Z" />
          <path className={styles.flag} d="M0 -36l6 2l-6 2" />
        </g>
      );
    case "carriage":
      return (
        <g>
          <Quadruped x={17} />
          <path className={styles.thin} d="M8 -10L11 -12" />
          <path className={`${styles.line} ${styles.body}`} d="M-19 -4H8V-12H-19Z" />
          <Wheel x={-14} r={4} />
          <Wheel x={3} r={4} />
        </g>
      );
    case "horse":
      return <Quadruped x={0} size={1.15} />;
    case "sledge":
      return (
        <g>
          <Quadruped x={16} size={0.55} />
          <Quadruped x={26} size={0.55} />
          <path className={styles.thin} d="M6 -3L12 -5M12 -5L22 -5" />
          <path className={styles.line} d="M-18 0H6Q10 0 10 -4M-16 -3H4V0M-16 -3V0" />
        </g>
      );
    case "train":
      return (
        <g>
          <path className={`${styles.line} ${styles.body}`} d="M-17 -5H12V-17H-6V-21H-17Z" />
          <path className={styles.line} d="M5 -17V-25H9V-17" />
          <path className={styles.thin} d="M12 -5L16 -1H-18" />
          <Wheel x={-12} r={3.5} />
          <Wheel x={-2} r={3.5} />
          <Wheel x={7} r={3.5} />
        </g>
      );
    case "balloon":
      return (
        <g className={styles.sway}>
          <ellipse className={styles.envelope} cx="0" cy="-50" rx="14" ry="16" />
          <path className={styles.thin} d="M-12 -40L-6 -12M12 -40L6 -12M0 -34V-12" />
          <path className={styles.line} d="M-7 -12H7L6 1H-6Z" />
        </g>
      );
    case "plane":
      return (
        <g>
          <path className={`${styles.line} ${styles.body}`} d="M-20 -6Q-22 -11 -16 -11H14Q21 -9 14 -4H-16Z" />
          <path className={styles.line} d="M-6 -7L6 -7L2 3Z" />
          <path className={styles.line} d="M-17 -11L-22 -19L-13 -11" />
          <g transform="translate(20 -7.5)">
            <ellipse className={`${styles.thin} ${styles.propeller}`} rx="1" ry="6" />
          </g>
        </g>
      );
  }
}

import styles from "./CurtainCall.module.css";

/**
 * The curtain call at the end of the book: a gentleman in a top hat walks in with his cane,
 * lifts his hat, and sweeps it out in a deep court bow, then rises and puts it back on. He
 * plays once and stays, and pauses with the stage. Drawn like the stage's figures (feet at
 * y = 0, about 31 tall with the hat), facing right in his own drawing and turned to walk in
 * from the right. Arm angles were worked out so his hand stays on the cane through the bow.
 */
const FIGURE_TALL = 31;

export function CurtainCall({
  width,
  height,
  playing,
  ink,
  accent,
}: {
  width: number;
  height: number;
  playing: boolean;
  ink: string;
  accent: string;
}) {
  if (width <= 0 || height <= 0) return null;
  const W = 100;
  const H = Math.max(30, (W * height) / width);
  const floor = H - 3;
  const k = Math.min((floor - 2) / FIGURE_TALL, (H * (H < 60 ? 0.7 : 0.5)) / FIGURE_TALL, 1.5);
  return (
    <svg
      className={`${styles.call} ${playing ? styles.playing : ""}`}
      viewBox={`0 0 ${W} ${H}`}
      style={{ "--ink": ink, "--accent": accent, "--enter": `${W / 2 + 14}px` } as React.CSSProperties}
      aria-hidden="true"
    >
      <g transform={`translate(${W / 2} ${floor})`}>
        <g className={styles.enter}>
          <g transform={`scale(${-k} ${k})`}>
            <Gentleman />
          </g>
        </g>
      </g>
    </svg>
  );
}

function Hat({ y }: { y: number }) {
  // A top hat: brim, tall crown, a band in the stage's accent colour.
  return (
    <g>
      <path d={`M-2.2 ${y}v-5.4h4.4v5.4z`} className={styles.hat} />
      <path d={`M-2.2 ${y - 1.1}h4.4`} className={styles.band} />
      <path d={`M-3.5 ${y}h7`} className={styles.brim} />
    </g>
  );
}

function Gentleman() {
  return (
    <g className={styles.bob}>
      {/* The cane stays planted while he bows. */}
      <path className={styles.cane} d="M5.5 0L4 -11" />
      <path className={styles.caneTop} d="M4 -11q-.2-1.6 1.2-1.5q1.1.2.7 1.3" />
      <circle cx="5.5" cy="-0.2" r="0.45" className={styles.ferrule} />

      {/* Legs, from the hip. */}
      <g transform="translate(0 -10)">
        <g className={`${styles.joint} ${styles.legB}`}>
          <path className={styles.limbBack} d="M0 0v10" />
        </g>
        <g className={`${styles.joint} ${styles.legF}`}>
          <path className={styles.limb} d="M0 0v10" />
        </g>
      </g>

      {/* Everything above the hip bends in the bow. */}
      <g transform="translate(0 -10)">
        <g className={`${styles.joint} ${styles.upper}`}>
          <g transform="translate(0 10)">
            {/* The hat arm, behind the body. */}
            <g transform="translate(0 -18)">
              <g className={`${styles.joint} ${styles.hatUpper}`}>
                <path className={styles.limbBack} d="M0 0v4.5" />
                <g transform="translate(0 4.5)">
                  <g className={`${styles.joint} ${styles.hatFore}`}>
                    <path className={styles.limbBack} d="M0 0v4" />
                    {/* The hat in his hand: drawn upside down, since the arm points up when he takes it. */}
                    <g className={styles.hatInHand} transform="translate(0.4 4.2) rotate(180)">
                      <Hat y={0} />
                    </g>
                  </g>
                </g>
              </g>
            </g>
            <path className={styles.limb} d="M0 -10V-19.4" />
            <circle cx="0" cy="-22.4" r="3" className={styles.head} />
            <circle cx="1.3" cy="-23.1" r="0.38" className={styles.eye} />
            <path
              className={styles.moustache}
              d="M0.4 -21.5q.7-.6 1.3 0q.6-.6 1.2 0M0.4 -21.5q-.3.4-.7.1M2.9 -21.5q.3.4.6.1"
            />
            <path className={styles.smile} d="M1.1 -20.6q.8.5 1.6 0" />
            <g className={styles.hatOnHead}>
              <Hat y={-25.1} />
            </g>
            {/* A bow tie in the accent colour. */}
            <path className={styles.tie} d="M-1 -19.6l1 .5 1-.5v1.2l-1-.5-1 .5z" />
            {/* The cane arm, in front. */}
            <g transform="translate(0 -18)">
              <g className={`${styles.joint} ${styles.caneUpper}`}>
                <path className={styles.limb} d="M0 0v4.5" />
                <g transform="translate(0 4.5)">
                  <g className={`${styles.joint} ${styles.caneFore}`}>
                    <path className={styles.limb} d="M0 0v4" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

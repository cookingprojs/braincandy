import styles from "./SceneBackdrop.module.css";

/**
 * Small holiday touches on the stage in the Kiroween look: jack-o'-lanterns glowing in the
 * bottom corners, two bats crossing the sky, and a cobweb in the top corner. They are pinned
 * to the frame's corners (not drawn into the scene, which is cropped differently on tall and
 * wide screens), stay small and away from the text and the cast, and show only when the
 * page's look is Kiroween (see `.bc-holiday` in globals.css), so Everyday keeps a plain stage.
 */
function Pumpkin({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="3.4" ry="2.7" fill="#e86f12" />
      <path
        d="M-1.2-2.6C-1.4-.5-1.4.8-1.1 2.6M1.2-2.6C1.4-.5 1.4.8 1.1 2.6"
        stroke="#b44f06"
        strokeWidth="0.35"
        fill="none"
      />
      <path d="M-.2-2.6l.3-1.3h.7l-.3 1.3z" fill="#4a7a2a" />
      <g className={styles.lantern} fill="#ffd36b">
        <path d="M-2-.6l.9-.9.9.9zM.2-.6l.9-.9.9.9z" />
        <path d="M-1.9.7q1.9 1.5 3.8 0l-.6.9-.6-.4-.7.5-.7-.5-.6.4z" />
      </g>
    </g>
  );
}

function Bat({ x, y, delay }: { x: number; y: number; delay: string }) {
  return (
    <g className={styles.batFlight} style={{ animationDelay: delay }}>
      <path
        className={styles.batWings}
        transform={`translate(${x} ${y})`}
        fill="#5a478f"
        d="M0-.5L.4-1.4L.7-.7C1.6-1.5 2.8-1.8 4-1.2C3.2-.8 3.1 0 3.2.8C2.6.3 1.9.5 1.6 1.1C1.3.5.6.5.3 1.3L0 .9L-.3 1.3C-.6.5-1.3.5-1.6 1.1C-1.9.5-2.6.3-3.2.8C-3.1 0-3.2-.8-4-1.2C-2.8-1.8-1.6-1.5-.7-.7L-.4-1.4Z"
      />
    </g>
  );
}

export function HolidayDecor() {
  return (
    <div className={`bc-holiday ${styles.holiday}`} aria-hidden="true">
      <svg className={styles.pumpkinsLeft} viewBox="0 0 22 10">
        <Pumpkin x={6} y={5.5} s={1.4} />
        <Pumpkin x={15} y={7} s={0.95} />
      </svg>
      <svg className={styles.pumpkinsRight} viewBox="0 0 12 10">
        <Pumpkin x={6} y={5.5} s={1.25} />
      </svg>
      <svg className={styles.web} viewBox="0 0 16 16">
        <g stroke="#cbbfe6" strokeWidth="0.3" fill="none" opacity="0.55">
          <path d="M16 0L0 0M16 0L2 10M16 0L9 15M16 0L16 16" />
          <path d="M3 0q1 2.6 3.6 2.6M6.6 4.4q2.4 1 4.4.6M10 8.8q1.8 1 3 2.6M13.6 11.6q1.2.6 2.4.6" />
          <path d="M8 0q.8 3.4 3.8 4.4M11.8 4.4q1.4 1.6 4.2 1.8" />
        </g>
      </svg>
      <svg className={styles.bats} viewBox="0 0 100 30" preserveAspectRatio="xMidYMid meet">
        <Bat x={20} y={10} delay="0s" />
        <Bat x={50} y={18} delay="-5s" />
      </svg>
    </div>
  );
}

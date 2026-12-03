import styles from "./KidsDecor.module.css";

/**
 * The picture-book layer of a kids' book's stage: a rainbow and a smiling sun in the sky,
 * clouds drifting by, a string of bunting, balloons floating up, butterflies, and a green
 * meadow with flowers along the bottom. Bright, gentle, and never over the words (the
 * passage sits in its own box above it). Moves only while the stage plays; still with
 * reduced motion. Original artwork, drawn in code.
 */
const BALLOONS = [
  { x: 12, color: "#ff5d8f", delay: 0 },
  { x: 84, color: "#ffd23f", delay: 4 },
  { x: 30, color: "#7b5cff", delay: 9 },
  { x: 66, color: "#3fc4ff", delay: 13 },
];
const FLAGS = ["#ff5d8f", "#ffd23f", "#3fc4ff", "#8fe388", "#ff9f6b", "#c9a7ff"];
const FLOWERS = [6, 17, 29, 41, 55, 68, 79, 92];
const PETALS = ["#ff5d8f", "#ffd23f", "#ffffff", "#c9a7ff"];

export function KidsDecor({ playing }: { playing: boolean }) {
  return (
    <div className={`${styles.decor} ${playing ? styles.playing : ""}`} aria-hidden="true">
      {/* The sky band: as wide as the stage, whatever its shape. */}
      <svg className={styles.sky} viewBox="0 0 100 46" preserveAspectRatio="xMidYMin meet">
        {/* Rainbow */}
        <g opacity="0.75" fill="none" strokeWidth="2.2">
          {["#ff6b6b", "#ffb84d", "#ffe066", "#7bd389", "#5ec8f2", "#9b8cff"].map((c, i) => (
            <path key={c} d={`M${8 + i * 2.2} 50a${42 - i * 2.2} ${34 - i * 2.2} 0 0 1 ${84 - i * 4.4} 0`} stroke={c} />
          ))}
        </g>

        {/* Smiling sun */}
        <g className={styles.sun} transform="translate(15 17) scale(0.8)">
          <g className={styles.rays} stroke="#ffcf3f" strokeWidth="1.4" strokeLinecap="round">
            {Array.from({ length: 10 }, (_, i) => (
              <path key={i} d="M0 -9.5v-3" transform={`rotate(${i * 36})`} />
            ))}
          </g>
          <circle r="7.5" fill="#ffd23f" />
          <circle cx="-2.4" cy="-1.4" r="0.9" fill="#5a3a00" />
          <circle cx="2.4" cy="-1.4" r="0.9" fill="#5a3a00" />
          <path d="M-3 1.8q3 3 6 0" stroke="#5a3a00" strokeWidth="0.8" fill="none" strokeLinecap="round" />
          <circle cx="-4.4" cy="1.6" r="1.1" fill="#ff8fa3" opacity="0.7" />
          <circle cx="4.4" cy="1.6" r="1.1" fill="#ff8fa3" opacity="0.7" />
        </g>

        {/* Clouds */}
        {[
          { y: 14, s: 0.8, d: 0 },
          { y: 28, s: 0.6, d: -30 },
        ].map((c, i) => (
          <g key={i} className={styles.cloud} style={{ animationDelay: `${c.d}s` }}>
            <g transform={`translate(0 ${c.y}) scale(${c.s})`} fill="#ffffff" opacity="0.95">
              <ellipse cx="0" cy="0" rx="7" ry="4" />
              <ellipse cx="5" cy="-2" rx="5" ry="4" />
              <ellipse cx="-5" cy="-1" rx="4" ry="3" />
            </g>
          </g>
        ))}

        {/* Bunting across the top */}
        <path d="M-2 3q26 7 52 1t52 1" stroke="#ffffff" strokeWidth="0.35" fill="none" opacity="0.9" />
        {Array.from({ length: 13 }, (_, i) => {
          const x = -1 + i * 8.4;
          const y = 3 + Math.sin((i / 12) * Math.PI * 2) * 2 + (i < 6 ? i * 0.35 : (12 - i) * 0.35);
          return (
            <path
              key={i}
              className={styles.flag}
              style={{ animationDelay: `${-i * 0.3}s` }}
              d={`M${x - 1.8} ${y}h3.6l-1.8 3.6z`}
              fill={FLAGS[i % FLAGS.length]}
            />
          );
        })}
      </svg>
      {/* Balloons and butterflies, in proportion, over the whole stage. */}
      <svg className={styles.middle} viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">
        {/* Balloons floating up */}
        {BALLOONS.map((b) => (
          <g key={b.x} className={styles.balloon} style={{ animationDelay: `${-b.delay}s` }}>
            <g transform={`translate(${b.x} 104)`}>
              <path d="M0 4.6q-1.4 4 .6 8" stroke="#ffffff" strokeWidth="0.3" fill="none" opacity="0.8" />
              <ellipse cx="0" cy="0" rx="2.6" ry="3.3" fill={b.color} />
              <ellipse cx="-1.1" cy="-1.4" rx="0.8" ry="1.2" fill="#ffffff" opacity="0.5" />
              <path d="M-0.7 3.9h1.4l-.7 .9z" fill={b.color} />
            </g>
          </g>
        ))}

        {/* Butterflies */}
        {[
          { x: 78, y: 60, c: "#ff9f6b", d: 0 },
          { x: 24, y: 68, c: "#c9a7ff", d: -3 },
        ].map((f, i) => (
          <g key={i} className={styles.flutter} style={{ animationDelay: `${f.d}s` }}>
            <g transform={`translate(${f.x} ${f.y})`}>
              <g className={styles.wings}>
                <ellipse cx="-1.6" cy="-0.6" rx="1.7" ry="1.3" fill={f.c} />
                <ellipse cx="1.6" cy="-0.6" rx="1.7" ry="1.3" fill={f.c} />
                <ellipse cx="-1.2" cy="1" rx="1.1" ry="0.9" fill={f.c} opacity="0.85" />
                <ellipse cx="1.2" cy="1" rx="1.1" ry="0.9" fill={f.c} opacity="0.85" />
              </g>
              <path d="M0 -1.6v3.4" stroke="#3a2a1a" strokeWidth="0.45" strokeLinecap="round" />
            </g>
          </g>
        ))}
      </svg>
      {/* A meadow over the ground, as wide and tall as the ground is. */}
      <svg className={styles.meadow} viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d="M0 6q12-5 25-1t25 0 25-1 25 1v30H0z" fill="#7bd389" />
        <path d="M0 16q14-4 28 0t26-1 24 1 22-1v20H0z" fill="#5fbf6f" />
      </svg>
      <svg className={styles.flowers} viewBox="0 0 100 10" preserveAspectRatio="xMidYMax meet">
        {FLOWERS.map((x, i) => (
          <g key={x} className={styles.flower} style={{ animationDelay: `${-i * 0.4}s` }}>
            <g transform={`translate(${x} ${5 + (i % 3)})`}>
              <path d="M0 0v3" stroke="#3f9a4f" strokeWidth="0.5" />
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx="0" cy="-1.2" r="0.9" fill={PETALS[i % PETALS.length]} transform={`rotate(${a})`} />
              ))}
              <circle r="0.7" fill="#ffb84d" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

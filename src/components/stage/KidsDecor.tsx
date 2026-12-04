import type { AtmosphereId } from "@/lib/scene/mapping";
import styles from "./KidsDecor.module.css";

/** Which picture-book scene suits the place: a meadow, the seaside, the woods, snow, night, or a playroom. */
type KidsScene = "meadow" | "sea" | "woods" | "snow" | "night" | "room";
function sceneFor(atmosphere: AtmosphereId): KidsScene {
  switch (atmosphere) {
    case "ocean":
      return "sea";
    case "forest":
    case "fog":
      return "woods";
    case "snow":
    case "mountains":
      return "snow";
    case "night":
    case "graveyard":
      return "night";
    case "hearth":
    case "church":
    case "castle":
      return "room";
    default:
      return "meadow";
  }
}

const GROUND: Record<KidsScene, [string, string]> = {
  meadow: ["#7bd389", "#5fbf6f"],
  sea: ["#ffe2a0", "#f5cf7a"],
  woods: ["#6cc47a", "#4fae62"],
  snow: ["#ffffff", "#e6f0fb"],
  night: ["#4f9f6a", "#3f8a58"],
  room: ["#ff9fb8", "#ff86a6"],
};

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

export function KidsDecor({ playing, atmosphere = "none" }: { playing: boolean; atmosphere?: AtmosphereId }) {
  const scene = sceneFor(atmosphere);
  const [top, bottom] = GROUND[scene];
  return (
    <div className={`${styles.decor} ${playing ? styles.playing : ""}`} aria-hidden="true">
      {/* The sky band: as wide as the stage, whatever its shape. */}
      <svg className={styles.sky} viewBox="0 0 100 46" preserveAspectRatio="xMidYMin meet">
        {scene === "night" ? <FriendlyNight /> : null}
        {scene === "night" ? null : (
          <>
            {/* Rainbow */}
            <g opacity="0.75" fill="none" strokeWidth="2.2">
              {["#ff6b6b", "#ffb84d", "#ffe066", "#7bd389", "#5ec8f2", "#9b8cff"].map((c, i) => (
                <path
                  key={c}
                  d={`M${8 + i * 2.2} 50a${42 - i * 2.2} ${34 - i * 2.2} 0 0 1 ${84 - i * 4.4} 0`}
                  stroke={c}
                />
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
          </>
        )}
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
      {scene === "sea" ? <Seaside /> : null}
      <svg className={styles.meadow} viewBox="0 0 100 30" preserveAspectRatio="none">
        <path d="M0 6q12-5 25-1t25 0 25-1 25 1v30H0z" fill={top} />
        <path d="M0 16q14-4 28 0t26-1 24 1 22-1v20H0z" fill={bottom} />
      </svg>
      <GroundFriends scene={scene} />
      <svg
        className={styles.flowers}
        viewBox="0 0 100 10"
        preserveAspectRatio="xMidYMax meet"
        style={scene === "snow" || scene === "sea" || scene === "room" ? { display: "none" } : undefined}
      >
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

/** A smiling moon, twinkling stars, and fireflies, for night scenes. */
function FriendlyNight() {
  return (
    <>
      <g transform="translate(80 14)">
        <circle r="8" fill="#fff3b0" />
        <circle cx="3" cy="-2" r="7" fill="#7aa8e0" opacity="0.35" />
        <circle cx="-2.6" cy="-1" r="0.8" fill="#6a5a2a" />
        <path d="M-4 2q2 2 4 0" stroke="#6a5a2a" strokeWidth="0.6" fill="none" strokeLinecap="round" />
      </g>
      {[
        [12, 8],
        [26, 16],
        [44, 7],
        [58, 18],
        [36, 28],
        [66, 30],
        [8, 30],
      ].map(([x, y], i) => (
        <path
          key={i}
          className={styles.twinkle}
          style={{ animationDelay: `${i * 0.5}s` }}
          d={`M${x} ${y! - 2}l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z`}
          fill="#fff3b0"
        />
      ))}
    </>
  );
}

/** Gentle waves and a little sailboat, above the sand. */
function Seaside() {
  return (
    <svg className={styles.sea} viewBox="0 0 100 20" preserveAspectRatio="none">
      <rect y="4" width="100" height="16" fill="#3fb6e8" />
      <path
        className={styles.waves}
        d="M0 4q5-3 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0v3H0z"
        fill="#8fdcff"
      />
      <g className={styles.boat}>
        <path d="M60 8h14l-2 3H62z" fill="#ff6b6b" />
        <path d="M67 8V0l6 7z" fill="#ffffff" />
        <path d="M66 8V2l-4 6z" fill="#ffd23f" />
      </g>
    </svg>
  );
}

/** Friends on the ground: mushrooms and a smiling tree in the woods, a snowman in the snow, toys in the playroom, a crab on the beach, fireflies at night. */
function GroundFriends({ scene }: { scene: KidsScene }) {
  if (scene === "meadow") return null;
  return (
    <svg className={styles.friends} viewBox="0 0 100 24" preserveAspectRatio="xMidYMax meet">
      {scene === "woods" ? (
        <>
          <g transform="translate(14 0)">
            <rect x="-1.4" y="8" width="2.8" height="14" fill="#8a5a32" />
            <circle cy="6" r="7" fill="#4fae62" />
            <circle cx="-2.4" cy="5" r="0.7" fill="#2a3a1a" />
            <circle cx="2.4" cy="5" r="0.7" fill="#2a3a1a" />
            <path d="M-2 8q2 1.6 4 0" stroke="#2a3a1a" strokeWidth="0.6" fill="none" />
          </g>
          {[
            [70, "#ff5d5d"],
            [80, "#ff9f6b"],
            [88, "#ff5d5d"],
          ].map(([x, c]) => (
            <g key={x as number} transform={`translate(${x} 17)`}>
              <rect x="-0.9" y="0" width="1.8" height="5" fill="#fff6e8" />
              <path d="M-4 1a4 3.4 0 0 1 8 0z" fill={c as string} />
              <circle cx="-1.4" cy="-0.6" r="0.6" fill="#fff" />
              <circle cx="1.4" cy="-1.2" r="0.5" fill="#fff" />
            </g>
          ))}
        </>
      ) : null}
      {scene === "snow" ? (
        <g transform="translate(80 0)">
          <circle cy="17" r="5" fill="#ffffff" stroke="#cfe0f0" strokeWidth="0.4" />
          <circle cy="9.6" r="3.6" fill="#ffffff" stroke="#cfe0f0" strokeWidth="0.4" />
          <circle cx="-1.2" cy="9" r="0.45" fill="#2a2a3a" />
          <circle cx="1.2" cy="9" r="0.45" fill="#2a2a3a" />
          <path d="M0 10l3 .6-3 .6z" fill="#ff8c42" />
          <path d="M-3.6 12.6h7.2v1.4h-7.2z" fill="#ff5d8f" />
          <path d="M-3.4 4.6h6.8v-.8h-1.6v-3h-3.6v3h-1.6z" fill="#3a3a5a" />
        </g>
      ) : null}
      {scene === "room" ? (
        <>
          <g transform="translate(14 12)">
            <rect width="5" height="5" fill="#ff5d5d" />
            <rect x="5.4" width="5" height="5" fill="#3fc4ff" />
            <rect x="2.7" y="-5.4" width="5" height="5" fill="#ffd23f" />
          </g>
          <g transform="translate(84 10)">
            <circle cy="7" r="5" fill="#c98a4a" />
            <circle cy="0" r="3.6" fill="#c98a4a" />
            <circle cx="-3" cy="-2.6" r="1.4" fill="#c98a4a" />
            <circle cx="3" cy="-2.6" r="1.4" fill="#c98a4a" />
            <circle cx="-1.2" cy="-0.4" r="0.45" fill="#3a2414" />
            <circle cx="1.2" cy="-0.4" r="0.45" fill="#3a2414" />
            <ellipse cy="1.2" rx="1.4" ry="1" fill="#e8c09a" />
          </g>
        </>
      ) : null}
      {scene === "sea" ? (
        <g transform="translate(18 18)">
          <ellipse rx="4" ry="2.6" fill="#ff6b4a" />
          <path d="M-4-1l-2.6-2.6M4-1l2.6-2.6M-3 1.6l-2 1.6M3 1.6l2 1.6" stroke="#ff6b4a" strokeWidth="0.8" />
          <circle cx="-1.2" cy="-2.6" r="0.7" fill="#2a1a1a" />
          <circle cx="1.2" cy="-2.6" r="0.7" fill="#2a1a1a" />
        </g>
      ) : null}
      {scene === "night"
        ? [12, 30, 52, 74, 90].map((x, i) => (
            <circle
              key={x}
              className={styles.twinkle}
              style={{ animationDelay: `${i * 0.7}s` }}
              cx={x}
              cy={6 + (i % 3) * 4}
              r="0.9"
              fill="#f8ff8a"
            />
          ))
        : null}
    </svg>
  );
}

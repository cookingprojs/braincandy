import type { Cue } from "@/lib/perform/direction";
import styles from "./director.module.css";

/**
 * Cartoon marks: the small signs old animation uses so a feeling or an action reads at a
 * glance. Speech bubbles take turns over the speakers, hearts float up, sweat flies off a
 * frightened head, steam rises from an angry one, sparkles twinkle around joy and wonder, an
 * exclamation or question mark pops up, dust kicks up behind feet and wheels, smoke puffs from
 * engines, and speed lines trail anything fast. Drawn in figure units around head positions.
 */
export interface Head {
  x: number;
  /** Top of the head. */
  y: number;
  /** Size of the figure, so a giant's marks are bigger. */
  scale: number;
}

interface CuesProps {
  cues: Cue[];
  heads: Head[];
  /** Ground line and the cast's horizontal extent, for dust and speed lines. */
  ground: number;
  back: number;
  smoke?: { x: number; y: number };
  /** The scene is drawn mirrored (travelling left); letters are flipped back so they read. */
  mirrored: boolean;
  /** Speed lines run up from a falling figure instead of trailing behind. */
  falling: boolean;
}

function Glyph(props: { x: number; y: number; text: string; className?: string; mirrored: boolean }) {
  const { x, y, text, className, mirrored } = props;
  return (
    <g transform={`translate(${x} ${y}) scale(${mirrored ? -1 : 1} 1)`}>
      <text className={className} textAnchor="middle">
        {text}
      </text>
    </g>
  );
}

const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + 1.2 * s}c${-1.8 * s} ${-2.4 * s} ${-4.6 * s} ${-0.6 * s} ${-2.8 * s} ${1.6 * s}l${2.8 * s} ${2.8 * s} ${2.8 * s} ${-2.8 * s}c${1.8 * s} ${-2.2 * s} ${-1 * s} ${-4 * s} ${-2.8 * s} ${-1.6 * s}z`;

export function Cues({ cues, heads, ground, back, smoke, mirrored, falling }: CuesProps) {
  const has = (c: Cue) => cues.includes(c);
  const first = heads[0];
  if (!first) return null;
  return (
    <g className={styles.cues}>
      {has("speech")
        ? heads.slice(0, 2).map((h, i) => (
            // The animated group sits inside the placed one: a CSS animation would replace
            // the placement transform otherwise.
            <g
              key={`speech-${i}`}
              transform={`translate(${h.x + (i % 2 ? -4 : 4) * h.scale} ${h.y - 7 * h.scale}) scale(${h.scale})`}
            >
              <g className={styles.bubble} style={{ animationDelay: `${i * 1.6}s` }}>
                <path
                  className={styles.bubbleShape}
                  d="M-6 -4h12a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-8l-3 3v-3h-1a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z"
                />
                {[-3, 0, 3].map((dx) => (
                  <circle key={dx} className={styles.bubbleDot} cx={dx} cy="0" r="0.8" />
                ))}
              </g>
            </g>
          ))
        : null}

      {has("hearts")
        ? [0, 1, 2].map((i) => {
            const h = heads[1] ? { x: (first.x + heads[1].x) / 2, y: Math.min(first.y, heads[1].y) } : first;
            return (
              <path
                key={`heart-${i}`}
                className={`${styles.accentFill} ${styles.rise}`}
                style={{ animationDelay: `${i * 0.9}s` }}
                d={heart(h.x + (i - 1) * 3, h.y - 3, 0.9 * first.scale)}
              />
            );
          })
        : null}

      {has("sweat")
        ? [-1, 1].map((side) => (
            <path
              key={`sweat-${side}`}
              className={`${styles.drop} ${side < 0 ? styles.flyLeft : styles.flyRight}`}
              d={`M${first.x + side * 3.5 * first.scale} ${first.y + 2 * first.scale}q-1 1.6 0 2.4q1 -0.8 0 -2.4z`}
            />
          ))
        : null}

      {has("steam")
        ? [0, 1, 2].map((i) => (
            <circle
              key={`steam-${i}`}
              className={`${styles.puff} ${styles.steam}`}
              style={{ animationDelay: `${i * 0.4}s` }}
              cx={first.x + (i - 1) * 2 * first.scale}
              cy={first.y - 1}
              r={1.4 * first.scale}
            />
          ))
        : null}

      {has("sparkles")
        ? [
            [-5, -2],
            [5, -4],
            [-3, -7],
            [4, 1],
          ].map(([dx, dy], i) => (
            <path
              key={`spark-${i}`}
              className={`${styles.accentFill} ${styles.twinkle}`}
              style={{ animationDelay: `${i * 0.35}s` }}
              d={`M${first.x + dx! * first.scale} ${first.y + dy! * first.scale - 1.4}l0.5 1l1 0.4l-1 0.4l-0.5 1l-0.5 -1l-1 -0.4l1 -0.4z`}
            />
          ))
        : null}

      {has("exclaim") ? (
        <g className={styles.pop}>
          <Glyph x={first.x + 2 * first.scale} y={first.y - 3} text="!" className={styles.mark} mirrored={mirrored} />
        </g>
      ) : null}
      {has("question") ? (
        <g className={styles.pop} style={{ animationDelay: "0.8s" }}>
          <Glyph x={first.x - 2 * first.scale} y={first.y - 3} text="?" className={styles.mark} mirrored={mirrored} />
        </g>
      ) : null}

      {has("zzz")
        ? [0, 1].map((i) => (
            <g key={`z-${i}`} className={styles.zzz} style={{ animationDelay: `${i * 1.4}s` }}>
              <Glyph x={first.x + 4} y={first.y - 2} text="z" className={styles.zLetter} mirrored={mirrored} />
            </g>
          ))
        : null}

      {has("dust")
        ? [0, 1, 2].map((i) => (
            <circle
              key={`dust-${i}`}
              className={`${styles.puff} ${styles.dust}`}
              style={{ animationDelay: `${i * 0.25}s` }}
              cx={back - 2 - i * 2}
              cy={ground - 1}
              r="1.6"
            />
          ))
        : null}

      {has("smoke") && smoke
        ? [0, 1, 2, 3].map((i) => (
            <circle
              key={`smoke-${i}`}
              className={`${styles.puff} ${styles.smoke}`}
              style={{ animationDelay: `${i * 0.5}s` }}
              cx={smoke.x}
              cy={smoke.y}
              r="2.2"
            />
          ))
        : null}

      {has("speed")
        ? [0, 1, 2].map((i) =>
            falling ? (
              <path
                key={`speed-${i}`}
                className={`${styles.speed} ${styles.streak}`}
                style={{ animationDelay: `${i * 0.15}s` }}
                d={`M${first.x - 3 + i * 3} ${first.y - 4}v-8`}
              />
            ) : (
              <path
                key={`speed-${i}`}
                className={`${styles.speed} ${styles.streak}`}
                style={{ animationDelay: `${i * 0.15}s` }}
                d={`M${back - 3} ${first.y + 6 + i * 4}h-9`}
              />
            ),
          )
        : null}
    </g>
  );
}

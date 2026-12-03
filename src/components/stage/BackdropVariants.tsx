import type { AtmosphereId } from "@/lib/scene/mapping";
import styles from "./SceneBackdrop.module.css";

/**
 * More places for each atmosphere, so books (and chapters) do not all share one picture: a
 * village or a castle at night, a lamp-lit street in the rain, a cabin in the woods, a
 * lighthouse at sea, a chapel by the graves, a castle on the peak, a snowy village, a
 * library by the fire, a ruined tower on the moor. Drawn on the same 100 by 100 grid and the
 * same three parallax layers as the base scenes. Original artwork in code.
 */

function Moon({ accent, x = 78, y = 20 }: { accent: string; x?: number; y?: number }) {
  return (
    <g className={`${styles.far} ${styles.sky}`}>
      <circle cx={x} cy={y} r="7" fill={accent} opacity="0.9" />
      <circle cx={x} cy={y} r="14" fill={accent} opacity="0.12" />
    </g>
  );
}

function Windows({ accent, at }: { accent: string; at: Array<[number, number]> }) {
  return (
    <g fill={accent} opacity="0.85">
      {at.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="2" height="2.4" />
      ))}
    </g>
  );
}

function Village({ accent, snow = false }: { accent: string; snow?: boolean }) {
  return (
    <>
      <path className={styles.far} fill="#161b33" d="M0 70c15-6 25 2 40-2s30-8 45-3 15 4 15 4V100H0z" />
      {/* Buildings stand out from the sky, so their lit windows never seem to float. */}
      <g className={styles.mid} fill="#1f2650" stroke="#3a4380" strokeWidth="0.35">
        <path d="M6 82v-9l6-5 6 5v9zM20 82v-12l7-6 7 6v12zM40 82V60l3-10 3 10v22zM52 82v-8l5-4 5 4v8zM66 82v-11l7-6 7 6v11zM84 82v-8l5-5 5 5v8z" />
        <rect x="0" y="82" width="100" height="18" />
      </g>
      {snow ? (
        <g className={styles.mid} fill="#e8eef7" opacity="0.85">
          <path d="M6 73l6-5 6 5-6-3zM20 70l7-6 7 6-7-3.4zM52 74l5-4 5 4-5-2.4zM66 71l7-6 7 6-7-3.4zM84 74l5-5 5 5-5-2.6z" />
          <path d="M0 84c20-2 40 1 60-1s30 2 40 0v3H0z" />
        </g>
      ) : null}
      <g className={styles.mid}>
        <Windows
          accent={accent}
          at={[
            [10, 75],
            [25, 73],
            [29, 73],
            [42, 66],
            [56, 76],
            [70, 74],
            [88, 76],
          ]}
        />
      </g>
    </>
  );
}

function Castle({ accent, y = 52 }: { accent: string; y?: number }) {
  return (
    <g className={styles.far}>
      <path
        fill="#262d58"
        stroke="#414a86"
        strokeWidth="0.4"
        d={`M30 ${y + 30}V${y + 8}h4v-4h3v4h4V${y}l4-6 4 6v${12}h5V${y + 4}l3-5 3 5v${18}h4v-6h3v6h4v${16}z`}
      />
      <rect x="45" y={y + 6} width="2" height="3" fill={accent} opacity="0.9" />
      <rect x="61" y={y + 10} width="2" height="3" fill={accent} opacity="0.7" />
    </g>
  );
}

function LampPost({ x, accent }: { x: number; accent: string }) {
  return (
    <g className={styles.near}>
      <path stroke="#2a3244" strokeWidth="1.1" d={`M${x} 92V62`} />
      <path fill="#2a3244" d={`M${x - 2.5} 62h5l-1-3h-3z`} />
      <circle cx={x} cy="63.5" r="1.6" fill={accent} opacity="0.9" />
      <circle cx={x} cy="66" r="9" fill={accent} opacity="0.1" />
    </g>
  );
}

function Tree({ x, y, fill, h = 20 }: { x: number; y: number; fill: string; h?: number }) {
  return <path fill={fill} d={`M${x} ${y - h}l-5 ${h * 0.55}h3l-4 ${h * 0.45}h12l-4-${h * 0.45}h3z`} />;
}

/** How many extra places each atmosphere has. Variant 0 is always the base scene. */
export const VARIANT_COUNT: Record<AtmosphereId, number> = {
  none: 3,
  night: 3,
  rain: 2,
  storm: 2,
  snow: 2,
  fog: 2,
  forest: 2,
  ocean: 2,
  mountains: 2,
  hearth: 2,
  graveyard: 2,
  church: 1,
  street: 1,
  castle: 1,
  market: 1,
};

/** The extra place `variant` (1 or more) for an atmosphere. */
export function VariantLayers({
  atmosphere,
  accent,
  variant,
}: {
  atmosphere: AtmosphereId;
  accent: string;
  variant: number;
}) {
  switch (atmosphere) {
    case "none":
    case "night":
      return variant === 1 ? (
        <>
          <Moon accent={accent} x={20} y={18} />
          <Village accent={accent} />
        </>
      ) : (
        <>
          <Moon accent={accent} />
          <Castle accent={accent} />
          <path className={styles.mid} fill="#0e1226" d="M0 84c20-8 34-4 50-6s34 2 50 4v18H0z" />
        </>
      );
    case "rain":
    case "storm":
      return (
        <>
          <g className={styles.mid} fill="#242c3e" stroke="#39445c" strokeWidth="0.35">
            <path d="M0 80V52l8-7 8 7v28zM18 80V46l10-8 10 8v34zM40 80V56l7-6 7 6v24zM56 80V48l9-8 9 8v32zM76 80V54l8-7 8 7v26zM92 80V50l8-6v30z" />
            <rect x="0" y="80" width="100" height="20" />
          </g>
          <g className={styles.mid}>
            <Windows
              accent={accent}
              at={[
                [6, 60],
                [24, 52],
                [31, 62],
                [46, 64],
                [62, 54],
                [68, 66],
                [82, 62],
              ]}
            />
          </g>
          <LampPost x={14} accent={accent} />
          <LampPost x={70} accent={accent} />
          <path className={styles.near} stroke={accent} strokeWidth="0.4" opacity="0.35" d="M10 95h8M66 96h9M40 94h6" />
        </>
      );
    case "forest":
      return (
        <>
          <g className={styles.far}>
            {[4, 18, 30, 72, 86, 98].map((x) => (
              <Tree key={x} x={x} y={66} fill="#1b3024" h={22} />
            ))}
          </g>
          <g className={styles.mid}>
            <path fill="#2a1c12" stroke="#4a3322" strokeWidth="0.4" d="M38 78V64l12-9 12 9v14z" />
            <path fill="#120c08" d="M54 58v-6h4v9z" />
            <rect x="46" y="67" width="4" height="4" fill={accent} opacity="0.9" />
            <path fill="none" stroke="#3a3f4a" strokeWidth="1.4" opacity="0.5" d="M56 51c-2-4 2-6 0-10s2-6 1-9" />
          </g>
          <g className={styles.near} fill="#08120d">
            <Tree x={8} y={92} fill="#08120d" h={30} />
            <Tree x={92} y={92} fill="#08120d" h={28} />
            <path d="M0 86c30-3 40 4 50 3s40-6 50-3v14H0z" />
          </g>
          <path className={styles.near} fill="#20302a" opacity="0.6" d="M44 100l4-14h6l6 14z" />
        </>
      );
    case "ocean":
      return (
        <>
          <Moon accent={accent} x={24} y={18} />
          <path className={styles.mid} fill="#0c2638" d="M0 64h100v36H0z" />
          <g className={styles.mid}>
            <path fill="#04101a" d="M70 66l5-4 13-2 12 3v3z" />
            <path fill="#0d1b29" d="M82.5 61V50h4v11z" />
            <path fill="#04101a" d="M81.5 50h6l-1.3-2.6h-3.4z" />
            <rect x="83.3" y="47.6" width="2.4" height="2.4" fill={accent} />
            <path fill={accent} opacity="0.12" d="M84.5 48.8L34 42v14z" />
          </g>
          <path className={styles.near} fill="#081a28" d="M0 74c10-3 15 3 25 0s15-3 25 0 15 3 25 0 15-3 25 0v26H0z" />
        </>
      );
    case "church":
    case "street":
    case "castle":
    case "market":
      return null;
    case "graveyard":
      return (
        <>
          <Moon accent={accent} x={22} y={16} />
          <g className={styles.far} fill="#2a2246" stroke="#40366a" strokeWidth="0.4">
            <path d="M52 76V52l10-10 10 10v24z" />
            <path d="M60 42V26l2-5 2 5v16z" />
            <path d="M61 22v-3h2v3zM59.5 20.5h5" stroke="#16122a" strokeWidth="0.8" />
          </g>
          <rect className={styles.far} x="60" y="58" width="4" height="6" rx="2" fill={accent} opacity="0.6" />
          <g className={styles.mid} stroke="#100d1a" strokeWidth="0.9">
            {Array.from({ length: 21 }, (_, i) => (
              <path key={i} d={`M${i * 5} 86v-9`} />
            ))}
            <path d="M0 79h100M0 83h100" />
          </g>
          <g className={styles.mid} fill="#221d33">
            <path d="M12 88v-8a4 4 0 0 1 8 0v8zM74 88v-7h7v7zM88 88v-9a3.5 3.5 0 0 1 7 0v9z" />
          </g>
          <rect className={styles.near} x="0" y="88" width="100" height="12" fill="#0d0b16" />
        </>
      );
    case "mountains":
      return (
        <>
          <Moon accent={accent} x={20} y={16} />
          <path className={styles.far} fill="#3a4866" d="M0 66l14-18 10 10 18-30 16 22 12-12 30 28v34H0z" />
          <path className={styles.mid} fill="#273452" d="M0 80l24-14 16 8 22-14 20 12 18-6v34H0z" />
          <g className={styles.mid}>
            <path fill="#262d58" stroke="#414a86" strokeWidth="0.4" d="M55 64v-7h2v-2h2v2h2v-5l2.5-4 2.5 4v12z" />
            <rect x="62.8" y="54" width="1.6" height="2.2" fill={accent} />
          </g>
        </>
      );
    case "snow":
      return (
        <>
          <path
            className={styles.far}
            fill="#3a4866"
            opacity="0.7"
            d="M0 62l18-20 14 12 16-22 20 20 12-8 20 18v38H0z"
          />
          <Village accent={accent} snow />
        </>
      );
    case "hearth":
      return (
        <>
          <rect className={styles.far} x="0" y="0" width="100" height="88" fill="#1a0f0a" />
          <g className={styles.far}>
            <rect x="6" y="14" width="34" height="70" fill="#2a160d" />
            {[22, 36, 50, 64].map((y) => (
              <g key={y}>
                <path stroke="#4a2a16" strokeWidth="1" d={`M6 ${y + 12}h34`} />
                {Array.from({ length: 10 }, (_, i) => (
                  <rect
                    key={i}
                    x={8 + i * 3.1}
                    y={y + 4 - (i % 3)}
                    width="2.4"
                    height={8 + (i % 3)}
                    fill={["#5a2e1a", "#3d2a4a", "#2f4030", "#6a4a20"][(i + y) % 4]}
                  />
                ))}
              </g>
            ))}
          </g>
          <rect
            className={styles.mid}
            x="58"
            y="16"
            width="26"
            height="34"
            rx="12"
            fill="#1d2440"
            stroke="#5a3a24"
            strokeWidth="1.2"
          />
          <circle className={styles.mid} cx="76" cy="26" r="3" fill={accent} opacity="0.7" />
          <g className={`${styles.mid} ${styles.flame}`}>
            <path fill="#5a3a24" d="M68 74h6v12h-6z" />
            <path fill="#ffd36b" d="M71 74c-2-2-1-5 0-7 1 2 2 4 0 7z" />
          </g>
          <ellipse className={styles.mid} cx="71" cy="72" rx="8" ry="8" fill="#ffb84d" opacity="0.12" />
          <rect className={styles.near} x="0" y="86" width="100" height="14" fill="#120a06" />
        </>
      );
    case "fog":
      return (
        <>
          <path className={styles.far} fill="#4b5566" opacity="0.6" d="M0 76c25-4 45 2 60 0s30-3 40-1v25H0z" />
          <g className={styles.mid} fill="#2e3440">
            <path d="M64 82V48l3-4 3 3 3-5 3 4v36z" />
            <path d="M66 56h2v4h-2zM72 64h2v4h-2z" fill="#4b5566" />
            <path d="M20 84V66m0 6l-6-5m6 2l5-7m-5 12l-4-2" stroke="#2e3440" strokeWidth="1.4" fill="none" />
          </g>
          <rect className={styles.near} x="0" y="86" width="100" height="14" fill="#262c36" />
        </>
      );
  }
}

import styles from "./SceneBackdrop.module.css";

/**
 * The stage's newer places, on the same 100 by 100 grid and three parallax layers as the
 * other scenes: inside a church, a lamp-lit city street, a castle's great hall, and a market
 * square. Restrained colours with one warm accent, like the rest. Original artwork in code.
 */

function Flame({ x, y }: { x: number; y: number }) {
  return (
    <g className={styles.flame}>
      <path fill="#ff8a2b" d={`M${x} ${y}c-1.6 1.6-1.8 3.6 0 4.6 1.8-1 1.6-3 0-4.6z`} />
      <path fill="#ffd36b" d={`M${x} ${y + 1.8}c-.6.8-.6 1.8 0 2.4.6-.6.6-1.6 0-2.4z`} />
    </g>
  );
}

export function Church({ accent }: { accent: string }) {
  const panes = ["#4a6fd8", "#d84a5a", "#e8b04a", "#4ab07a", "#9b6bff"];
  return (
    <>
      <rect className={styles.far} x="0" y="0" width="100" height="100" fill="#15131f" />
      {/* The tall window, glowing */}
      <g className={styles.far}>
        <path fill="#0e0d16" d="M38 62V26a12 12 0 0 1 24 0v36z" />
        {panes.map((c, i) => (
          <path key={c} fill={c} opacity="0.75" d={`M${40 + (i % 2) * 10} ${30 + Math.floor(i / 2) * 10}h9v9h-9z`} />
        ))}
        <path fill={accent} opacity="0.6" d="M41 26a9 9 0 0 1 18 0z" />
        <path fill={accent} opacity="0.08" d="M38 62l-20 38h64l-20-38z" />
      </g>
      {/* Columns */}
      <g className={styles.mid} fill="#211d33">
        <rect x="12" y="10" width="8" height="78" />
        <rect x="80" y="10" width="8" height="78" />
        <path d="M10 10h12v3H10zM78 10h12v3H78z" />
      </g>
      {/* Altar and candles */}
      <g className={styles.mid}>
        <rect x="40" y="72" width="20" height="10" fill="#2a2338" />
        <rect x="43" y="66" width="1.6" height="6" fill="#efe6d0" />
        <rect x="55.4" y="66" width="1.6" height="6" fill="#efe6d0" />
        <Flame x={43.8} y={61.4} />
        <Flame x={56.2} y={61.4} />
      </g>
      {/* Pews */}
      <g className={styles.near} fill="#3a2418">
        <path d="M2 88h34v3H2zM64 88h34v3H64zM4 91v6h2v-6zM32 91v6h2v-6zM66 91v6h2v-6zM94 91v6h2v-6z" />
      </g>
      <rect className={styles.near} x="0" y="96" width="100" height="4" fill="#0d0b14" />
    </>
  );
}

export function Street({ accent }: { accent: string }) {
  return (
    <>
      {/* Rooftops and chimneys against the sky */}
      <g className={styles.far} fill="#1a2036">
        <path d="M0 52h12V42l6-6 6 6v10h10V38h4v-4h4v4h4v14h12V44l7-7 7 7v8h12V40l6-5 6 5v60H0z" />
      </g>
      <g className={styles.mid} fill="#232b48" stroke="#3a4570" strokeWidth="0.35">
        <path d="M0 86V60h18V54l8-6 8 6v6h10V58h14v28zM58 86V56l9-7 9 7v30zM78 86V62h22v24z" />
      </g>
      {/* Lit windows and a shop's warm front */}
      <g className={styles.mid} fill={accent} opacity="0.85">
        <rect x="4" y="66" width="3" height="4" />
        <rect x="10" y="66" width="3" height="4" />
        <rect x="24" y="60" width="3" height="4" />
        <rect x="62" y="62" width="3" height="4" />
        <rect x="70" y="62" width="3" height="4" />
        <rect x="84" y="68" width="3" height="4" />
        <rect x="92" y="68" width="3" height="4" />
      </g>
      <rect className={styles.mid} x="46" y="72" width="10" height="14" fill={accent} opacity="0.25" />
      <path className={styles.mid} fill="#a8432f" d="M44 70h14l-2 3H46z" />
      {/* A lamp post and cobbles */}
      <g className={styles.near}>
        <path stroke="#2a3244" strokeWidth="1.1" d="M88 94V64" />
        <path fill="#2a3244" d="M85.5 64h5l-1-3h-3z" />
        <circle cx="88" cy="65.5" r="1.6" fill={accent} opacity="0.9" />
        <circle cx="88" cy="68" r="10" fill={accent} opacity="0.1" />
      </g>
      <rect className={styles.near} x="0" y="86" width="100" height="14" fill="#141826" />
      <g className={styles.near} fill="none" stroke="#232a3c" strokeWidth="0.4">
        <path d="M0 90h100M0 94h100M6 86v4M18 86v4M30 86v4M42 86v4M54 86v4M66 86v4M78 86v4M90 86v4M12 90v4M24 90v4M36 90v4M48 90v4M60 90v4M72 90v4M84 90v4M96 90v4" />
      </g>
    </>
  );
}

export function CastleHall({ accent }: { accent: string }) {
  return (
    <>
      <rect className={styles.far} x="0" y="0" width="100" height="100" fill="#14131c" />
      {/* Stone arches */}
      <g className={styles.far} fill="#0c0b12">
        <path d="M6 70V34a10 10 0 0 1 20 0v36zM40 70V30a10 10 0 0 1 20 0v40zM74 70V34a10 10 0 0 1 20 0v36z" />
      </g>
      <g className={styles.far} fill="none" stroke="#2a2838" strokeWidth="0.5">
        <path d="M0 20h100M0 40h6M26 40h14M60 40h14M94 40h6M0 60h6M26 60h14M60 60h14M94 60h6" />
      </g>
      {/* Banners */}
      <g className={styles.mid}>
        <path fill="#8a1f2a" d="M28 22h8v22l-4-3-4 3z" />
        <path fill="#1f3a8a" d="M64 22h8v22l-4-3-4 3z" />
        <path fill={accent} opacity="0.8" d="M31 28l1 2 1-2-1-1zM67 28l1 2 1-2-1-1z" />
      </g>
      {/* Torches on the walls */}
      <g className={styles.mid}>
        <path stroke="#4a3424" strokeWidth="1.2" d="M20 56l2-6M80 56l-2-6" />
        <Flame x={22.4} y={45.4} />
        <Flame x={77.6} y={45.4} />
        <circle cx="22" cy="50" r="8" fill="#ff8a2b" opacity="0.1" />
        <circle cx="78" cy="50" r="8" fill="#ff8a2b" opacity="0.1" />
      </g>
      {/* The throne */}
      <g className={styles.mid}>
        <path fill="#3a2a40" d="M44 80V54l6-4 6 4v26z" />
        <path fill="#8a1f2a" d="M46 70h8v6h-8z" />
        <path fill={accent} opacity="0.85" d="M47.5 52l2.5-3 2.5 3z" />
      </g>
      {/* Flagstones */}
      <rect className={styles.near} x="0" y="82" width="100" height="18" fill="#1d1b26" />
      <g className={styles.near} fill="none" stroke="#2c2a38" strokeWidth="0.4">
        <path d="M0 88h100M0 94h100M10 82v6M30 82v6M50 82v6M70 82v6M90 82v6M20 88v6M40 88v6M60 88v6M80 88v6" />
      </g>
    </>
  );
}

function Stall({ x, stripe, goods }: { x: number; stripe: string; goods: string[] }) {
  return (
    <g>
      <path stroke="#3a2a1a" strokeWidth="0.9" d={`M${x} 84V60M${x + 22} 84V60`} />
      <path fill="#f4efe4" d={`M${x - 2} 58l2-6h22l2 6z`} />
      {[0, 1, 2, 3, 4, 5].map((i) =>
        i % 2 ? null : <path key={i} fill={stripe} d={`M${x + i * 4} 52h4l-.5 6h-4.5z`} />,
      )}
      <path fill="#f4efe4" d={`M${x - 2} 58q3 3 6 0t6 0 6 0 6 0`} />
      <rect x={x} y="74" width="22" height="10" fill="#5a3a22" />
      {goods.map((c, i) => (
        <circle key={i} cx={x + 3 + i * 4} cy="72.6" r="1.8" fill={c} />
      ))}
    </g>
  );
}

export function Market({ accent }: { accent: string }) {
  return (
    <>
      <g className={styles.far} fill="#1d2540">
        <path d="M0 60h14V48l6-5 6 5v12h14V46l8-6 8 6v14h14V50l6-5 6 5v10h18v40H0z" />
      </g>
      {/* Bunting across the square */}
      <g className={styles.far}>
        <path fill="none" stroke="#c9c2b0" strokeWidth="0.3" d="M0 30q50 10 100 0" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <path
            key={i}
            fill={["#e8433a", "#ffd36b", "#4a86d8", "#5fbf6f"][i % 4]}
            opacity="0.85"
            d={`M${5 + i * 10} ${30 + Math.sin((i / 9) * Math.PI) * 5}h4l-2 4z`}
          />
        ))}
      </g>
      <g className={styles.mid}>
        <Stall x={8} stripe="#c23a3a" goods={["#e8433a", "#ff9a3d", "#e8433a", "#ffd36b", "#5fbf6f"]} />
        <Stall x={68} stripe="#3a6ac2" goods={["#9b6bff", "#5fbf6f", "#ffd36b", "#e8433a", "#ff9a3d"]} />
      </g>
      {/* Crates and a lantern */}
      <g className={styles.near}>
        <rect x="40" y="84" width="9" height="7" fill="#6a4a2a" stroke="#4a321c" strokeWidth="0.4" />
        <rect x="50" y="86" width="7" height="5" fill="#6a4a2a" stroke="#4a321c" strokeWidth="0.4" />
        <circle cx="44.5" cy="83" r="1.6" fill="#e8433a" />
        <circle cx="47" cy="83.2" r="1.5" fill="#5fbf6f" />
        <circle cx="53.5" cy="85" r="1.4" fill="#ffd36b" />
        <circle cx="50" cy="50" r="1.4" fill={accent} opacity="0.9" />
        <circle cx="50" cy="50" r="6" fill={accent} opacity="0.12" />
      </g>
      <rect className={styles.near} x="0" y="91" width="100" height="9" fill="#171a24" />
    </>
  );
}

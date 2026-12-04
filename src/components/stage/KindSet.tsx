import type { BookKind } from "@/lib/scene/character";
import styles from "./KindSet.module.css";

/**
 * The stage set for books that are not stories (see `bookCharacter`): a business book plays in
 * an office at dusk, its chart rising on the easel; a self-help book plays at sunrise above a
 * calm path, with a plant and an open journal. Both sit low and to the sides, behind the words.
 * Original drawings; they move only while the show plays.
 */
export function KindSet({ kind, playing }: { kind: Exclude<BookKind, "story">; playing: boolean }) {
  return (
    <div className={`${styles.set} ${styles[kind]} ${playing ? styles.playing : ""}`} aria-hidden="true">
      <svg className={styles.scene} viewBox="0 0 100 100" preserveAspectRatio="xMidYMax slice">
        {kind === "business" ? <Office /> : <Sunrise />}
      </svg>
    </div>
  );
}

function Office() {
  return (
    <>
      {/* The window: a city at dusk, its lights coming on */}
      <rect x="8" y="10" width="84" height="46" rx="1" fill="#1b2a44" />
      <rect x="8" y="10" width="84" height="46" rx="1" fill="url(#dusk)" />
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2c3e6b" />
          <stop offset="0.7" stopColor="#e9845a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f6c46b" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      {[
        [10, 30, 8, 26],
        [19, 22, 6, 34],
        [26, 34, 10, 22],
        [37, 18, 7, 38],
        [45, 28, 9, 28],
        [55, 24, 6, 32],
        [62, 32, 11, 24],
        [74, 20, 8, 36],
        [83, 30, 8, 26],
      ].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#141c30" />
          {Array.from({ length: Math.floor(h! / 5) }, (_, r) => (
            <rect
              key={r}
              className={styles.window}
              x={x! + 1.2}
              y={y! + 2 + r * 5}
              width={w! - 2.4}
              height="1.4"
              fill="#ffd27a"
              style={{ animationDelay: `${(i * 7 + r * 3) % 11}s` }}
            />
          ))}
        </g>
      ))}
      <rect x="8" y="10" width="84" height="46" rx="1" fill="none" stroke="#3a2c22" strokeWidth="2" />
      <path d="M50 10v46M8 33h84" stroke="#3a2c22" strokeWidth="1" />
      {/* The floor and the desk */}
      <rect x="0" y="80" width="100" height="20" fill="#3a2c22" />
      <rect x="54" y="68" width="40" height="3" rx="0.6" fill="#6b4a32" />
      <rect x="58" y="71" width="2.4" height="12" fill="#4a3424" />
      <rect x="88" y="71" width="2.4" height="12" fill="#4a3424" />
      {/* A laptop and a mug of coffee */}
      <path d="M62 68l2-9h16l2 9z" fill="#c9ced8" />
      <rect x="64.5" y="60" width="15" height="7" fill="#5fb8ff" opacity="0.55" />
      <rect x="84" y="63.5" width="5" height="4.5" rx="1" fill="#f2ead8" />
      <path d="M89 64.6q2 1.4 0 2.6" stroke="#f2ead8" strokeWidth="0.8" fill="none" />
      <path
        className={styles.steam}
        d="M85.6 62q-1-1.6 0-3t0-3M87.4 62q-1-1.6 0-3t0-3"
        stroke="#fff"
        strokeOpacity="0.5"
        strokeWidth="0.5"
        fill="none"
      />
      {/* An easel with a chart that rises */}
      <path d="M10 84l6-28M24 84l-6-28M17 56v28" stroke="#6b4a32" strokeWidth="1.2" />
      <rect x="8" y="50" width="18" height="16" fill="#f8f4ea" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          className={styles.bar}
          x={10.5 + i * 4}
          y={52}
          width="2.6"
          height={12}
          fill={i === 3 ? "#2fa36b" : "#5f86d9"}
          style={{ transform: `scaleY(${0.3 + i * 0.22})`, animationDelay: `${i * 0.4}s` }}
        />
      ))}
      <path className={styles.trend} d="M10 63l4-3 4 1 4-5 3-2" stroke="#e8433a" strokeWidth="0.7" fill="none" />
      {/* A clock on the wall */}
      <circle cx="74" cy="6" r="3.6" fill="#f2ead8" stroke="#3a2c22" strokeWidth="0.6" />
      <path className={styles.hand} d="M74 6V3.4" stroke="#3a2c22" strokeWidth="0.5" />
      <path d="M74 6h1.8" stroke="#3a2c22" strokeWidth="0.5" />
    </>
  );
}

function Sunrise() {
  return (
    <>
      <defs>
        <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a9cd6" />
          <stop offset="0.55" stopColor="#f7b38a" />
          <stop offset="1" stopColor="#ffe2a6" />
        </linearGradient>
        <radialGradient id="sun">
          <stop offset="0" stopColor="#fff6d6" />
          <stop offset="1" stopColor="#ffd06b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#dawn)" />
      {/* The sun rising, with slow rays */}
      <g className={styles.rays}>
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M50 62L48 20h4z" fill="#fff3c2" opacity="0.18" transform={`rotate(${i * 30} 50 62)`} />
        ))}
      </g>
      <circle className={styles.sun} cx="50" cy="62" r="16" fill="url(#sun)" />
      <circle className={styles.sun} cx="50" cy="62" r="8" fill="#ffe7a0" />
      {/* Calm hills and a path */}
      <path d="M0 66q25-10 50-2t50-4v40H0z" fill="#8fb98a" />
      <path d="M0 74q30-8 60-1t40-3v30H0z" fill="#6f9f6c" />
      <path d="M0 84q40-6 100 0v16H0z" fill="#557f54" />
      <path d="M50 100q-10-10 4-18t2-12" stroke="#e9d8b0" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Birds far off */}
      <path
        className={styles.birds}
        d="M20 30q2-2 4 0q2-2 4 0M70 24q1.6-1.6 3.2 0q1.6-1.6 3.2 0"
        stroke="#4a3a5a"
        strokeWidth="0.6"
        fill="none"
      />
      {/* A plant, an open journal and a candle in the foreground */}
      <path d="M8 94h10l-1.5 6h-7z" fill="#c8693c" />
      <path
        className={styles.leaf}
        d="M13 94q-6-6-4-12q4 4 4 12zM13 94q6-7 4-14q-5 5-4 14zM13 94q0-8 1-12"
        fill="#3f8a4a"
      />
      <path d="M78 95l8-3 8 3-8 2z" fill="#f8f4ea" />
      <path d="M86 92v5" stroke="#d9cdb4" strokeWidth="0.4" />
      <path d="M80 94.6l5-1.6M88 93l5 1.6" stroke="#b0a68e" strokeWidth="0.3" />
      <rect x="72" y="91" width="2.4" height="6" fill="#f2ead8" />
      <path className={styles.flame} d="M73.2 87.6q1.4 1.8 0 3.2q-1.4-1.4 0-3.2z" fill="#ffb54d" />
    </>
  );
}

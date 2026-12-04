import styles from "./Landing.module.css";

/**
 * The BrainCandy ghost, large, in a witch's hat and holding a wrapped candy: the landing
 * page's mascot. Original artwork drawn in code; it floats gently and holds still under
 * reduced motion.
 */
export function WitchGhost() {
  return (
    <svg
      className={styles.mascot}
      viewBox="0 -24 340 364"
      role="img"
      aria-label="The BrainCandy ghost in a witch's hat, holding a candy"
    >
      <defs>
        <linearGradient id="lg-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="0.7" stopColor="#ece6ff" stopOpacity="0.78" />
          <stop offset="1" stopColor="#d9ccff" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="lg-hat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b2366" />
          <stop offset="1" stopColor="#1c1033" />
        </linearGradient>
        <filter id="lg-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g className={styles.mascotFloat}>
        <g filter="url(#lg-glow)">
          <path
            d="M80 168a80 80 0 0 1 160 0v104c-13 12-26-12-40 0s-27 12-40 0-27-12-40 0-27 12-40 0z"
            fill="url(#lg-body)"
            stroke="#cdbdff"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
        </g>
        {/* Face */}
        <ellipse cx="132" cy="170" rx="11" ry="15" fill="#2b1650" />
        <ellipse cx="188" cy="170" rx="11" ry="15" fill="#2b1650" />
        <circle cx="136" cy="164" r="4" fill="#fff" />
        <circle cx="192" cy="164" r="4" fill="#fff" />
        <ellipse cx="114" cy="196" rx="10" ry="6" fill="#ff8fb1" opacity="0.5" />
        <ellipse cx="206" cy="196" rx="10" ry="6" fill="#ff8fb1" opacity="0.5" />
        <path d="M146 198q14 12 28 0" fill="none" stroke="#2b1650" strokeWidth="4.5" strokeLinecap="round" />
        {/* Witch's hat, a little crooked, with an orange band and buckle */}
        <g transform="rotate(-8 160 96)">
          <ellipse cx="160" cy="104" rx="98" ry="17" fill="url(#lg-hat)" />
          <path d="M106 102 C122 66 140 34 182 10 C170 40 176 70 214 102 Z" fill="url(#lg-hat)" />
          <path d="M182 10 q22 -6 30 12 q-14 -4 -22 4 z" fill="#2a1747" />
          <path d="M111 92 Q160 104 210 92 L214 102 Q160 116 106 102 Z" fill="#ff9a3d" />
          <rect x="150" y="92" width="18" height="16" rx="3" fill="none" stroke="#ffd27a" strokeWidth="3" />
          <circle cx="132" cy="62" r="2.4" fill="#ffd27a" />
          <circle cx="160" cy="40" r="1.8" fill="#ffd27a" />
        </g>
        {/* Arm holding a wrapped candy */}
        <path
          d="M228 212q30 2 40 26"
          fill="none"
          stroke="#ece6ff"
          strokeOpacity="0.9"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <g className={styles.candy}>
          <path d="M248 248 l-24 -14 l4 26 z" fill="#ff5fa2" />
          <path d="M300 268 l24 14 l-4 -26 z" fill="#ff5fa2" />
          <ellipse cx="274" cy="258" rx="30" ry="20" fill="#ff8fc4" />
          <path d="M254 248 q20 10 40 22" stroke="#fff" strokeWidth="5" strokeOpacity="0.8" fill="none" />
          <path d="M252 262 q22 8 42 2" stroke="#ffd27a" strokeWidth="4" fill="none" />
        </g>
      </g>
    </svg>
  );
}

/**
 * The BrainCandy logo: the friendly ghost mascot hugging a wrapped Halloween candy. Original
 * artwork drawn in code, on the same 160 by 160 grid as `GhostMascot`. The app icons in
 * `public/icons` are rendered from this drawing (scripts/build-icons.tsx).
 */
/**
 * `parts` lets the opening animation move pieces on their own: the smile, an open "boo"
 * mouth (drawn only when its class is given), and the candy with its arms.
 */
export function GhostLogoArt({
  parts = {},
}: {
  parts?: { smile?: string; openMouth?: string; candy?: string; head?: string };
} = {}) {
  return (
    <g className={parts.head}>
      {/* The ghost: a round head flowing into a wavy hem. */}
      <path
        d="M36 72a44 44 0 0 1 88 0v54c-7.3 6.5-14.7-6.5-22 0s-14.7 6.5-22 0-14.7-6.5-22 0-14.7 6.5-22 0z"
        fill="#f7f3ff"
        stroke="#cdbdff"
        strokeWidth="2"
      />
      <ellipse cx="65" cy="64" rx="6.5" ry="8.5" fill="#2b1650" />
      <ellipse cx="95" cy="64" rx="6.5" ry="8.5" fill="#2b1650" />
      <circle cx="67.5" cy="60.5" r="2.2" fill="#fff" />
      <circle cx="97.5" cy="60.5" r="2.2" fill="#fff" />
      <ellipse cx="55" cy="78" rx="6" ry="3.4" fill="#ff8fb1" opacity="0.6" />
      <ellipse cx="105" cy="78" rx="6" ry="3.4" fill="#ff8fb1" opacity="0.6" />
      <path
        className={parts.smile}
        d="M72 79q8 7 16 0"
        fill="none"
        stroke="#2b1650"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {parts.openMouth ? <ellipse className={parts.openMouth} cx="80" cy="81" rx="5" ry="6" fill="#2b1650" /> : null}
      <g className={parts.candy}>
        {/* The candy it holds: twisted wrapper ends, an orange sweet with purple stripes. */}
        <path d="M62 104 44 93l4 11-4 11Z" fill="#7b3fe4" stroke="#2b1650" strokeWidth="2" strokeLinejoin="round" />
        <path d="M98 104l18-11-4 11 4 11Z" fill="#7b3fe4" stroke="#2b1650" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="80" cy="104" rx="19" ry="15" fill="#ff8a1f" stroke="#5a2a06" strokeWidth="2.4" />
        <clipPath id="ghost-logo-candy">
          <ellipse cx="80" cy="104" rx="19" ry="15" />
        </clipPath>
        <g clipPath="url(#ghost-logo-candy)" fill="#7b3fe4" opacity="0.9">
          <path d="M64 122 77 86h6l-13 36Z" />
          <path d="M79 124l13-36h6l-13 36Z" />
        </g>
        <ellipse cx="73" cy="96" rx="6" ry="2.6" fill="#fff4dc" opacity="0.75" transform="rotate(-20 73 96)" />

        {/* Two little arms hugging the candy. */}
        <path d="M40 100q4 20 28 18" fill="none" stroke="#f7f3ff" strokeWidth="9" strokeLinecap="round" />
        <path d="M120 100q-4 20-28 18" fill="none" stroke="#f7f3ff" strokeWidth="9" strokeLinecap="round" />
        <path
          d="M40 100q4 20 28 18"
          fill="none"
          stroke="#cdbdff"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M120 100q-4 20-28 18"
          fill="none"
          stroke="#cdbdff"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>
    </g>
  );
}

/** The logo at a given size, for the header and anywhere the brand appears. */
export function GhostLogo({ size = 32, title }: { size?: number; title?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <GhostLogoArt />
    </svg>
  );
}

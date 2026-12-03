import { useId } from "react";

/**
 * The Candy mode icon: a wrapped Halloween sweet, orange with purple stripes and twisted
 * wrapper ends. Original artwork, drawn in code.
 */
export function CandyIcon({ size = 20, title }: { size?: number; title?: string }) {
  // Each icon needs its own clip id, since several can be on one page.
  const clip = `candy-${useId().replace(/:/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* Twisted wrapper ends. */}
      <path d="M8.5 16 2 10.5l1.6 5.5L2 21.5Z" fill="#7b3fe4" stroke="#2b1650" strokeWidth="1" strokeLinejoin="round" />
      <path
        d="M23.5 16 30 10.5l-1.6 5.5 1.6 5.5Z"
        fill="#7b3fe4"
        stroke="#2b1650"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* The sweet. */}
      <ellipse cx="16" cy="16" rx="8.5" ry="7" fill="#ff8a1f" stroke="#5a2a06" strokeWidth="1.2" />
      <clipPath id={clip}>
        <ellipse cx="16" cy="16" rx="8.5" ry="7" />
      </clipPath>
      <g clipPath={`url(#${clip})`} fill="#7b3fe4" opacity="0.9">
        <path d="M9 22 15 8h2.6L11.6 22Z" />
        <path d="M15.5 24 21.5 10h2.6L18.1 24Z" />
      </g>
      <ellipse cx="13" cy="12.5" rx="2.6" ry="1.3" fill="#fff4dc" opacity="0.7" transform="rotate(-20 13 12.5)" />
    </svg>
  );
}

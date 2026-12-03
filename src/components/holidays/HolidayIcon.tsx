import type { ThemeLook } from "@/lib/themes/themes";

/**
 * A small mark for each theme, for the theme menu: an open book for everyday reading, a
 * ghost for Kiroween, a tree for Christmas, a menorah for Hanukkah, a Meskel cross for
 * Genna and Timkat, a lantern for Lunar New Year, and a diya lamp for Diwali. Original
 * drawings on a 24 by 24 grid.
 */
export function HolidayIcon({ look, size = 20 }: { look: ThemeLook; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <Mark look={look} />
    </svg>
  );
}

function Mark({ look }: { look: ThemeLook }) {
  const line = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  switch (look) {
    case "everyday":
      return (
        <path
          {...line}
          d="M12 7c-2-1.6-5-2-8-1.6V18c3-.4 6 0 8 1.6M12 7c2-1.6 5-2 8-1.6V18c-3-.4-6 0-8 1.6M12 7v12.6"
        />
      );
    case "kiroween":
      return (
        <>
          <path {...line} d="M6 20V11a6 6 0 0 1 12 0v9l-2-1.6-2 1.6-2-1.6-2 1.6-2-1.6z" />
          <circle cx="10" cy="11" r="1" fill="#ff9a3d" />
          <circle cx="14" cy="11" r="1" fill="#ff9a3d" />
        </>
      );
    case "christmas":
      return (
        <>
          <path {...line} d="M12 3l-5 6h3l-4 5h3l-4 5h14l-4-5h3l-4-5h3z" />
          <path {...line} d="M12 19v2" />
          <circle cx="10" cy="12.5" r="1" fill="#e8433a" />
          <circle cx="14" cy="16" r="1" fill="#ffd36b" />
        </>
      );
    case "hanukkah":
      return (
        <>
          <path {...line} d="M4 9v3a8 8 0 0 0 16 0V9M7.5 9v3a4.5 4.5 0 0 0 9 0V9M12 6v14M9 21h6" />
          <path d="M12 2.6q1.2 1.4 0 2.6q-1.2-1.2 0-2.6z" fill="#ffd36b" />
        </>
      );
    case "genna":
      return (
        <>
          <path {...line} d="M12 3v18M7 8h10M9 4.5l3 3.5 3-3.5M9 19.5l3-3.5 3 3.5M6 6l2 2M18 6l-2 2" />
          <circle cx="12" cy="12" r="2" fill="#f2c230" />
        </>
      );
    case "lunar":
      return (
        <>
          <path {...line} d="M12 2v3M9 5h6M7 9c0-2 2-4 5-4s5 2 5 4v5c0 2-2 4-5 4s-5-2-5-4zM7 12h10M10 18v2M14 18v2" />
          <path d="M12 9v6" stroke="#ffcc4d" strokeWidth="1.4" />
        </>
      );
    case "diwali":
      return (
        <>
          <path {...line} d="M3 15c2 4 16 4 18 0M5 15c1-3 13-3 14 0" />
          <path d="M12 4q3 4 0 8q-3-4 0-8z" fill="#ffa41b" />
          <path d="M12 7q1.2 2 0 3.4q-1.2-1.4 0-3.4z" fill="#fff1b0" />
        </>
      );
  }
}

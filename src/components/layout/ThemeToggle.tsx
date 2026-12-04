"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { HolidayIcon } from "@/components/holidays/HolidayIcon";
import { THEME_COOKIE, type ThemeLook } from "@/lib/themes/themes";
import styles from "./ThemeToggle.module.css";

interface ThemeOption {
  id: string;
  name: string;
  look: ThemeLook;
  blurb?: string;
  /** When it is in season ("In season Oct 31 to Feb 28", "Opens Mar 14 to Apr 2"). */
  season?: string;
}

const ONE_YEAR = 60 * 60 * 24 * 365;

/** Remembers the choice and repaints at once; the server then re-renders with the new books. */
function applyTheme(next: ThemeOption): void {
  document.cookie = `${THEME_COOKIE}=${next.id}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
  document.documentElement.dataset.look = next.look;
}

/**
 * The theme menu: everyday reading and every holiday in season (Kiroween, Christmas,
 * Hanukkah…), each with its dates, then the holidays still to come with when they open.
 * A theme changes both the look and the books in the feed.
 */
export function ThemeToggle({
  current,
  options,
  upcoming = [],
}: {
  current: ThemeOption;
  options: ThemeOption[];
  /** Holidays out of season, shown with when they open; they cannot be chosen yet. */
  upcoming?: ThemeOption[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement | null>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (options.length < 2) return null;

  function choose(next: ThemeOption) {
    setOpen(false);
    if (next.id === current.id) return;
    applyTheme(next);
    startTransition(() => router.refresh());
  }

  const other = options.find((o) => o.id !== current.id)!;
  if (options.length === 2 && upcoming.length === 0)
    return (
      <button
        type="button"
        className={styles.toggle}
        onClick={() => choose(other)}
        aria-label={`Switch to ${other.name} theme`}
        disabled={pending}
      >
        <HolidayIcon look={other.look} />
        <span className={styles.tooltip} role="tooltip">
          {other.name} theme
        </span>
      </button>
    );

  return (
    <div className={styles.wrap} ref={menu}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Theme: ${current.name}. Choose a theme`}
        disabled={pending}
      >
        <HolidayIcon look={current.look} />
      </button>
      {open ? (
        <div id={id} className={styles.menu} role="radiogroup" aria-label="Theme">
          <p className={styles.menuTitle}>Choose a theme</p>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={o.id === current.id}
              className={styles.option}
              onClick={() => choose(o)}
            >
              <span className={styles.optionIcon} data-look={o.look}>
                <HolidayIcon look={o.look} size={22} />
              </span>
              <span className={styles.optionText}>
                <span className={styles.optionName}>{o.name}</span>
                {o.blurb ? <span className={styles.optionBlurb}>{o.blurb}</span> : null}
                {o.season ? <span className={styles.optionSeason}>{o.season}</span> : null}
              </span>
            </button>
          ))}
          {upcoming.length ? (
            <>
              <p className={styles.menuTitle}>Coming up</p>
              {upcoming.map((o) => (
                <div key={o.id} className={`${styles.option} ${styles.later}`} aria-disabled="true">
                  <span className={styles.optionIcon} data-look={o.look}>
                    <HolidayIcon look={o.look} size={22} />
                  </span>
                  <span className={styles.optionText}>
                    <span className={styles.optionName}>{o.name}</span>
                    {o.blurb ? <span className={styles.optionBlurb}>{o.blurb}</span> : null}
                    {o.season ? <span className={styles.optionSeason}>{o.season}</span> : null}
                  </span>
                </div>
              ))}
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

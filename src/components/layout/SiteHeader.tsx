import { Library, Search } from "@/components/brand/icons";
import Link from "next/link";
import { CandyIcon } from "@/components/brand/CandyIcon";
import { GhostLogo } from "@/components/brand/GhostLogo";
import { HomeLayoutToggle } from "@/components/home/HomeLayoutToggle";
import { AddOwnBookButton } from "@/components/library/AddOwnBookButton";
import { currentTheme } from "@/lib/themes/current";
import { availableThemes, themeSeason, upcomingHolidays } from "@/lib/themes/themes";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./SiteHeader.module.css";

/** Floating header over the discovery screens: wordmark, search, and theme switch. */
export async function SiteHeader({ home = false }: { home?: boolean }) {
  const theme = await currentTheme();
  // Every theme in season, with its dates; the holidays still to come are listed with when they open.
  const options = availableThemes().map((t) => {
    const season = themeSeason(t);
    return {
      id: t.id,
      name: t.name,
      look: t.look,
      blurb: t.blurb,
      season: season ? `In season ${season.label}` : undefined,
    };
  });
  const upcoming = upcomingHolidays().map(({ theme, label }) => ({
    id: theme.id,
    name: theme.name,
    look: theme.look,
    blurb: theme.blurb,
    season: `Opens ${label}`,
  }));
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.wordmark} aria-label="BrainCandy, discover">
        <GhostLogo size={34} />
        <span className={styles.name}>
          Brain<span>Candy</span>
        </span>
      </Link>
      <nav className={styles.actions} aria-label="Site">
        {home ? <HomeLayoutToggle className={styles.iconButton} /> : null}
        <AddOwnBookButton variant="icon" className={`${styles.iconButton} ${styles.wideOnly}`} />
        <Link href="/search" className={styles.iconButton} aria-label="Search">
          <Search aria-hidden="true" size={20} strokeWidth={1.8} />
          <span className={styles.tooltip} role="tooltip">
            Search
          </span>
        </Link>
        <Link href="/library" className={styles.iconButton} aria-label="Library">
          <Library aria-hidden="true" size={20} strokeWidth={1.8} />
          <span className={styles.tooltip} role="tooltip">
            Library
          </span>
        </Link>
        <Link href="/profile" className={styles.iconButton} aria-label="Your treats">
          <CandyIcon size={22} />
          <span className={styles.tooltip} role="tooltip">
            Your treats
          </span>
        </Link>
        {options.length > 1 ? (
          <ThemeToggle
            current={{ id: theme.id, name: theme.name, look: theme.look }}
            options={options}
            upcoming={upcoming}
          />
        ) : null}
      </nav>
    </header>
  );
}

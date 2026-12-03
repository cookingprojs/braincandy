"use client";

import { BookOpen, Ghost } from "@/components/brand/icons";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { THEME_COOKIE, type ThemeLook } from "@/lib/themes/themes";
import styles from "./ThemeToggle.module.css";

interface ThemeOption {
  id: string;
  name: string;
  look: ThemeLook;
}

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Switches between the everyday theme and the current holiday theme. The theme changes
 * both the look and the books in the feed. The name shows on hover and focus.
 */
export function ThemeToggle({ current, options }: { current: ThemeOption; options: ThemeOption[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = options.find((o) => o.id !== current.id);
  if (!next) return null;

  const Icon = next.look === "kiroween" ? Ghost : BookOpen;
  const label = `${next.name} theme`;

  function switchTheme() {
    if (!next) return;
    document.cookie = `${THEME_COOKIE}=${next.id}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
    document.documentElement.dataset.look = next.look;
    startTransition(() => router.refresh());
  }

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={switchTheme}
      aria-label={`Switch to ${label}`}
      disabled={pending}
    >
      <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
      <span className={styles.tooltip} role="tooltip">
        {label}
      </span>
    </button>
  );
}

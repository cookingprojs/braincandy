"use client";

import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  DEFAULT_SETTINGS,
  LIMITS,
  updateSettings,
  useReaderSettings,
  type ReaderFont,
  type ReaderLayout,
  type ReaderTheme,
  type ReaderWidth,
} from "@/lib/reading/settings";
import styles from "./ReaderSettingsPanel.module.css";

const LAYOUTS: Array<{ id: ReaderLayout; label: string }> = [
  { id: "scroll", label: "Scroll" },
  { id: "page", label: "Pages" },
];
const THEMES: Array<{ id: ReaderTheme; label: string }> = [
  { id: "dark", label: "Dark" },
  { id: "light", label: "Light" },
  { id: "paper", label: "Paper" },
  { id: "contrast", label: "High contrast" },
];
const FONTS: Array<{ id: ReaderFont; label: string }> = [
  { id: "serif", label: "Serif" },
  { id: "sans", label: "Sans" },
];
const WIDTHS: Array<{ id: ReaderWidth; label: string }> = [
  { id: "narrow", label: "Narrow" },
  { id: "medium", label: "Medium" },
  { id: "wide", label: "Wide" },
];

function Stepper({
  label,
  value,
  display,
  limits,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  limits: { min: number; max: number; step: number };
  onChange: (value: number) => void;
}) {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.stepper}>
        <button
          type="button"
          onClick={() => onChange(value - limits.step)}
          disabled={value <= limits.min}
          aria-label={`Decrease ${label.toLowerCase()}`}
        >
          <Minus aria-hidden="true" size={16} />
        </button>
        <output aria-live="polite">{display}</output>
        <button
          type="button"
          onClick={() => onChange(value + limits.step)}
          disabled={value >= limits.max}
          aria-label={`Increase ${label.toLowerCase()}`}
        >
          <Plus aria-hidden="true" size={16} />
        </button>
      </div>
    </div>
  );
}

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ id: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className={styles.field}>
      <legend className={styles.label}>{label}</legend>
      <div className={styles.choices}>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={styles.choice}
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Reading settings: reading mode, text size, font, spacing, page width, and reading theme. Changes apply at once. */
export function ReaderSettingsPanel({ onClose }: { onClose: () => void }) {
  const settings = useReaderSettings();
  const dialog = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby="reader-settings-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id="reader-settings-title" className={styles.title}>
            Reading settings
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={() => dialog.current?.close()}
            aria-label="Close reading settings"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>
        <Choice
          label="Reading mode"
          options={LAYOUTS}
          value={settings.layout}
          onChange={(layout) => updateSettings({ layout })}
        />
        <Choice label="Theme" options={THEMES} value={settings.theme} onChange={(theme) => updateSettings({ theme })} />
        <Stepper
          label="Text size"
          value={settings.fontSize}
          display={`${settings.fontSize}`}
          limits={LIMITS.fontSize}
          onChange={(fontSize) => updateSettings({ fontSize })}
        />
        <Choice label="Font" options={FONTS} value={settings.font} onChange={(font) => updateSettings({ font })} />
        <Stepper
          label="Line spacing"
          value={settings.lineHeight}
          display={settings.lineHeight.toFixed(1)}
          limits={LIMITS.lineHeight}
          onChange={(lineHeight) => updateSettings({ lineHeight })}
        />
        <Stepper
          label="Paragraph spacing"
          value={settings.paragraphSpacing}
          display={settings.paragraphSpacing.toFixed(1)}
          limits={LIMITS.paragraphSpacing}
          onChange={(paragraphSpacing) => updateSettings({ paragraphSpacing })}
        />
        <Choice
          label="Page width"
          options={WIDTHS}
          value={settings.width}
          onChange={(width) => updateSettings({ width })}
        />
        <button
          type="button"
          className={styles.reset}
          onClick={() => updateSettings({ ...DEFAULT_SETTINGS, layout: settings.layout })}
        >
          Reset to defaults
        </button>
      </div>
    </dialog>
  );
}

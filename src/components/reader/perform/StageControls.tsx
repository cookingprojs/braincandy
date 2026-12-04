"use client";

import { AudioLines, Gauge, Headphones, Music, Pause, Play, Sun, Volume2, VolumeX } from "@/components/brand/icons";
import type { CandyLeftControl, CandyRightControl } from "@/lib/reading/settings";
import { pagesFor, treatsFor, useTreats } from "@/lib/reading/treats";
import { CandyIcon } from "@/components/brand/CandyIcon";
import styles from "./StageControls.module.css";

/** What a vertical drag on each side of the stage can adjust, with reader-facing names. */
export const LEFT_LABELS: Record<CandyLeftControl, string> = { brightness: "Brightness", speed: "Speed" };
export const RIGHT_LABELS: Record<CandyRightControl, string> = {
  music: "Music",
  sounds: "Sounds",
  narration: "Narration",
};

const ICONS: Record<CandyLeftControl | CandyRightControl, React.ReactNode> = {
  brightness: <Sun aria-hidden="true" size={20} />,
  speed: <Gauge aria-hidden="true" size={20} />,
  music: <Music aria-hidden="true" size={20} />,
  sounds: <AudioLines aria-hidden="true" size={20} />,
  narration: <Headphones aria-hidden="true" size={20} />,
};

export interface Adjusting {
  label: string;
  /** 0 to 1, for the level bar. */
  level: number;
  /** The value as the reader reads it, for example "80%" or "260 words/min". */
  display: string;
}

interface StageControlsProps {
  /** While paused: which setting each side adjusts. Hidden again after a few idle seconds. */
  showChoices: boolean;
  left: CandyLeftControl;
  right: CandyRightControl;
  /** Only the sound channels that exist are offered. */
  rightOptions: CandyRightControl[];
  onLeft(choice: CandyLeftControl): void;
  onRight(choice: CandyRightControl): void;
  adjusting: Adjusting | null;
  /** Briefly shows a pause or play mark after a tap; a new id shows it again. */
  flash: { kind: "pause" | "play"; id: number } | null;
  /** Scene sound and music on or off: a switch under the left-side icons. */
  sound?: { on: boolean; toggle(): void };
  /** Each side's setting now, 0 to 1, for the sliders beside its icons. */
  levels: { left: { level: number; display: string }; right: { level: number; display: string } };
  /** A slider moved (mouse, keyboard, or touch): set that side's level, 0 to 1. */
  onLevel(side: "left" | "right", level: number): void;
}

/** While paused, how much the reader has read: treats and pages, since Candy shows no page numbers. */
function TreatCount() {
  const { words } = useTreats();
  return (
    <p className={styles.treats}>
      <CandyIcon size={22} />
      <span>
        {treatsFor(words)} treats · {pagesFor(words)} pages read
      </span>
    </p>
  );
}

/** A column of icon buttons on one edge; the selected one is what that side's drag adjusts. */
function Side<T extends CandyLeftControl | CandyRightControl>({
  side,
  options,
  value,
  labels,
  onChange,
  shown,
  extra,
  level,
  onLevel,
}: {
  extra?: React.ReactNode;
  level: { level: number; display: string };
  onLevel(level: number): void;
  side: "left" | "right";
  options: T[];
  value: T;
  labels: Record<T, string>;
  onChange(choice: T): void;
  shown: boolean;
}) {
  return (
    <div
      className={`${styles.choices} ${side === "left" ? styles.leftSide : styles.rightSide} ${shown ? "" : styles.away}`}
      role="radiogroup"
      aria-label={side === "left" ? "Dragging on the left adjusts" : "Dragging on the right adjusts"}
      aria-hidden={!shown}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {options.map((id) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          aria-label={labels[id]}
          title={labels[id]}
          tabIndex={shown ? 0 : -1}
          onClick={() => onChange(id)}
        >
          {ICONS[id]}
        </button>
      ))}
      {extra}
      {/* A slider for the chosen setting, for a mouse or keyboard as well as a finger. */}
      <input
        type="range"
        className={styles.slider}
        min={0}
        max={100}
        step={1}
        value={Math.round(level.level * 100)}
        aria-label={labels[value]}
        aria-valuetext={level.display}
        title={`${labels[value]}: ${level.display}`}
        tabIndex={shown ? 0 : -1}
        onChange={(e) => onLevel(Number(e.target.value) / 100)}
      />
    </div>
  );
}

/**
 * The Candy stage's light touch interface: no playback buttons, only feedback. A mark shows
 * after a tap and a level while a side is being dragged. While paused, each edge shows small
 * icons for what its drag adjusts; they slide away after a few idle seconds so the passage
 * can be read in peace.
 */
export function StageControls({
  showChoices,
  left,
  right,
  rightOptions,
  onLeft,
  onRight,
  adjusting,
  flash,
  sound,
  levels,
  onLevel,
}: StageControlsProps) {
  return (
    <>
      {flash ? (
        <div key={flash.id} className={styles.flash} aria-hidden="true">
          {flash.kind === "pause" ? <Pause size={40} /> : <Play size={40} />}
        </div>
      ) : null}
      <p className="visually-hidden" aria-live="polite">
        {flash?.kind === "pause" ? "Paused" : flash?.kind === "play" ? "Playing" : ""}
      </p>

      {adjusting ? (
        <div className={styles.level} role="status">
          <span>{adjusting.label}</span>
          <span className={styles.bar}>
            <span style={{ width: `${Math.round(adjusting.level * 100)}%` }} />
          </span>
          <span className={styles.value}>{adjusting.display}</span>
        </div>
      ) : null}

      <Side
        side="left"
        options={Object.keys(LEFT_LABELS) as CandyLeftControl[]}
        value={left}
        labels={LEFT_LABELS}
        onChange={onLeft}
        shown={showChoices}
        level={levels.left}
        onLevel={(l) => onLevel("left", l)}
        extra={
          sound ? (
            <button
              type="button"
              className={styles.soundSwitch}
              aria-pressed={sound.on}
              aria-label={sound.on ? "Turn scene sound and music off" : "Turn scene sound and music on"}
              title={sound.on ? "Turn scene sound and music off" : "Turn scene sound and music on"}
              tabIndex={showChoices ? 0 : -1}
              onClick={sound.toggle}
            >
              {sound.on ? <Volume2 aria-hidden="true" size={20} /> : <VolumeX aria-hidden="true" size={20} />}
            </button>
          ) : null
        }
      />
      <Side
        side="right"
        options={rightOptions}
        value={right}
        labels={RIGHT_LABELS}
        onChange={onRight}
        shown={showChoices}
        level={levels.right}
        onLevel={(l) => onLevel("right", l)}
      />
      {showChoices ? <TreatCount /> : null}
    </>
  );
}

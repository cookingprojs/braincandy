"use client";

import { useSyncExternalStore } from "react";
import { HauntedHeading, type Haunt } from "@/components/brand/HauntedHeading";
import { Minus, Plus } from "@/components/brand/icons";
import {
  AUDIOBOOK_NARRATOR,
  NO_NARRATOR,
  DEFAULT_SETTINGS,
  LIMITS,
  updateSettings,
  useReaderSettings,
  type ReaderFont,
  type ReaderLayout,
  type ReaderTheme,
  type ReaderWidth,
} from "@/lib/reading/settings";
import { CandyIcon } from "@/components/brand/CandyIcon";
import { PACE, stepPace } from "@/lib/reading/pace";
import { pickVoice, unlockSpeech, useSpeechSupported, useVoices } from "@/lib/audio/speech";
import { STUDIO_PREFIX, studioAvailable, useNarrator, useStudioBook } from "@/lib/audio/studio";
import { narratedChapters } from "@/components/covers/media-store";
import {
  NATURAL_PREFIX,
  NATURAL_VOICES,
  naturalDownloaded,
  naturalSupported,
  naturalVoiceFor,
  prepareNaturalVoice,
  useNaturalState,
} from "@/lib/audio/natural";
import { languagesOffered } from "@/lib/translate/translator";
import { onMobileData } from "@/lib/net/connection";
import { hapticsSupported } from "@/lib/haptics";
import { useTranslationUsable } from "@/components/translate/useTranslationUsable";
import { ReaderSheet } from "./ReaderSheet";
import { useFullscreen } from "./useFullscreen";
import styles from "./ReaderSettingsPanel.module.css";

const LAYOUTS: Array<{ id: ReaderLayout; label: string; icon?: React.ReactNode }> = [
  { id: "scroll", label: "Scroll" },
  { id: "page", label: "Pages" },
  { id: "perform", label: "Candy", icon: <CandyIcon size={18} /> },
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

/** An on/off switch row. */
function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <button
        type="button"
        className={`${styles.choice} ${styles.toggle}`}
        aria-pressed={on}
        aria-label={label}
        onClick={() => onChange(!on)}
      >
        {on ? "On" : "Off"}
      </button>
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
  options: Array<{ id: T; label: string; icon?: React.ReactNode }>;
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
            {o.icon}
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Reading settings: reading mode, full screen, text size, font, spacing, page width, and reading theme. Changes apply at once. */
/** Who lives on each section heading in the Kiroween look; no two the same. */
const SECTION_HAUNTS: Record<string, Haunt> = {
  Page: "spider",
  Candy: "cat",
  Voice: "ghost",
  Translation: "web",
  Sound: "bat",
};

/** A small section heading inside the settings, with a creature living on it in the Kiroween look. */
function Section({ title }: { title: string }) {
  return (
    <h3 className={styles.section}>
      <HauntedHeading text={title} haunt={SECTION_HAUNTS[title] ?? "spider"} />
    </h3>
  );
}

const noSubscribe = () => () => {};
/** The narrator list's entry for a book's studio narration. */
const STUDIO_CHOICE = "studio";
const studioNote = (chapters: number) =>
  `Studio narration covers the first ${chapters === 1 ? "chapter" : `${chapters} chapters`} of this book.`;
/** The "Read in" choice for the book's own text. */
const ORIGINAL = "original";

/**
 * Under the narrator list when a natural voice is chosen: the download it needs (asked once,
 * with its size), its progress, or what to do if it failed. Until it is ready, the device's
 * own voice reads.
 */
function NaturalVoiceNote({ narrator }: { narrator: string }) {
  const natural = naturalVoiceFor(narrator);
  const state = useNaturalState();
  if (!natural) return null;
  const mine = state.kind !== "idle" && state.voice === natural.id;
  if (mine && state.kind === "ready") return null;
  if (mine && state.kind === "loading")
    return (
      <p className={styles.note} role="status">
        Downloading the voice… {Math.round(state.share * 100)}%
      </p>
    );
  if (naturalDownloaded(natural.id) && !(mine && state.kind === "failed")) return null;
  const start = () => {
    unlockSpeech();
    void prepareNaturalVoice(natural, true);
  };
  return (
    <div className={styles.natural}>
      <p className={styles.note}>
        {mine && state.kind === "failed"
          ? "The voice did not finish downloading. Check your connection and try again."
          : `This voice reads on your device, in the reader and in trailers: a one-time download of about ${natural.megabytes} MB, then it works offline.${onMobileData() ? " You are on mobile data; Wi-Fi is better for this." : " Best on Wi-Fi."} Until then, your device's voice reads.`}
      </p>
      <button type="button" className={styles.choice} onClick={start}>
        {mine && state.kind === "failed" ? "Try again" : "Download voice"}
      </button>
    </div>
  );
}

export function ReaderSettingsPanel({
  onClose,
  hasAudiobook = false,
  translation,
  sound,
}: {
  onClose: () => void;
  hasAudiobook?: boolean;
  /** Translation on or off, the same switch as in the menu. */
  translation?: { on: boolean; target: string; choose: (code: string | null) => void };
  /** Scene sound and music on or off. */
  sound?: { on: boolean; toggle: () => void };
}) {
  const settings = useReaderSettings();
  const fullscreen = useFullscreen();
  const deviceSpeech = useSpeechSupported();
  // A book with studio narration can be read aloud on any device; it needs no device voice.
  const studioBook = useStudioBook();
  const hasStudio = studioAvailable(studioBook);
  const studioOn = useNarrator().startsWith(STUDIO_PREFIX);
  const canSpeak = deviceSpeech || hasStudio;
  const canTranslate = useTranslationUsable();
  const voices = useVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const voice = pickVoice(voices, settings.narrationVoice);
  const canNatural = useSyncExternalStore(noSubscribe, naturalSupported, () => false);
  const canVibrate = useSyncExternalStore(noSubscribe, hapticsSupported, () => false);

  return (
    <ReaderSheet
      id="reader-settings"
      title="Reading settings"
      closeLabel="Close reading settings"
      onClose={onClose}
      haunt="pumpkin"
      haunted
    >
      <Section title="Page" />
      <Choice
        label="Reading mode"
        options={LAYOUTS}
        value={settings.layout}
        onChange={(layout) => updateSettings({ layout })}
      />
      <Choice
        label="Theme"
        options={THEMES}
        value={settings.theme}
        onChange={(theme) => updateSettings({ theme, themeChosen: true })}
      />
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
      {settings.layout === "perform" ? (
        <>
          <Section title="Candy" />
          <p className={styles.note}>
            <CandyIcon size={18} /> Tap the stage to pause. Swipe sideways for the next passage. Drag up or down on the
            left or right side to adjust.
          </p>
          <Stepper
            label="Brightness"
            value={settings.candyBrightness}
            display={`${Math.round(settings.candyBrightness * 100)}%`}
            limits={LIMITS.candyBrightness}
            onChange={(candyBrightness) => updateSettings({ candyBrightness })}
          />
          <div className={styles.field}>
            <span className={styles.label}>Reading speed</span>
            <div className={styles.stepper}>
              <button
                type="button"
                onClick={() => updateSettings({ pace: stepPace(settings.pace, -1) })}
                disabled={settings.pace <= PACE.min}
                aria-label="Slower"
              >
                <Minus aria-hidden="true" size={16} />
              </button>
              <output aria-live="polite">{settings.pace} words/min</output>
              <button
                type="button"
                onClick={() => updateSettings({ pace: stepPace(settings.pace, 1) })}
                disabled={settings.pace >= PACE.max}
                aria-label="Faster"
              >
                <Plus aria-hidden="true" size={16} />
              </button>
            </div>
          </div>
          <Stepper
            label="Pause between passages"
            value={settings.passagePause}
            display={`${settings.passagePause.toFixed(1)} s`}
            limits={LIMITS.passagePause}
            onChange={(passagePause) => updateSettings({ passagePause })}
          />
          {canSpeak ? (
            <Toggle
              label="Narration"
              on={settings.candyNarration}
              onChange={(candyNarration) => updateSettings({ candyNarration })}
            />
          ) : null}
          <Toggle
            label="Scenery"
            on={settings.performScenery}
            onChange={(performScenery) => updateSettings({ performScenery })}
          />
          <Toggle
            label="Figures"
            on={settings.performFigures}
            onChange={(performFigures) => updateSettings({ performFigures })}
          />
        </>
      ) : null}
      {canSpeak || hasAudiobook ? (
        <>
          <Section title="Voice" />
          <label className={styles.field}>
            <span className={styles.label}>Narrator</span>
            <select
              className={styles.select}
              value={
                studioOn
                  ? STUDIO_CHOICE
                  : settings.narrationVoice === NO_NARRATOR ||
                      (settings.narrationVoice === AUDIOBOOK_NARRATOR && hasAudiobook) ||
                      (naturalVoiceFor(settings.narrationVoice) && canNatural)
                    ? settings.narrationVoice
                    : (voice?.name ?? NO_NARRATOR)
              }
              onChange={(e) =>
                e.target.value === STUDIO_CHOICE
                  ? updateSettings({ studioNarrator: true, narrationVoice: "" })
                  : updateSettings({ narrationVoice: e.target.value, studioNarrator: false })
              }
            >
              {hasStudio ? <option value={STUDIO_CHOICE}>Studio narrator</option> : null}
              <option value={NO_NARRATOR}>None</option>
              {hasAudiobook ? <option value={AUDIOBOOK_NARRATOR}>Your audiobook</option> : null}
              {canNatural ? (
                <optgroup label="Natural voices">
                  {NATURAL_VOICES.map((v) => (
                    <option key={v.id} value={`${NATURAL_PREFIX}${v.id}`}>
                      {v.label}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              {deviceSpeech && voices.length ? (
                <optgroup label="Voices on this device">
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </optgroup>
              ) : null}
            </select>
          </label>
          {studioOn && studioBook ? (
            <p className={styles.note}>{studioNote(narratedChapters(studioBook).length)}</p>
          ) : canNatural ? (
            <NaturalVoiceNote narrator={settings.narrationVoice} />
          ) : null}
          <Stepper
            label="Narration volume"
            value={settings.narrationVolume}
            display={`${Math.round(settings.narrationVolume * 100)}%`}
            limits={LIMITS.narrationVolume}
            onChange={(narrationVolume) => updateSettings({ narrationVolume })}
          />
          {canSpeak ? (
            <Stepper
              label="Narration speed"
              value={settings.narrationRate}
              display={`${settings.narrationRate.toFixed(1)}×`}
              limits={LIMITS.narrationRate}
              onChange={(narrationRate) => updateSettings({ narrationRate })}
            />
          ) : null}
        </>
      ) : null}
      <Section title="Translation" />
      {canTranslate && translation ? (
        // One list: the book's own English, or a language to read it in.
        <label className={styles.field}>
          <span className={styles.label}>Read in</span>
          <select
            className={styles.select}
            value={translation.on ? translation.target : ORIGINAL}
            onChange={(e) => translation.choose(e.target.value === ORIGINAL ? null : e.target.value)}
          >
            <option value={ORIGINAL}>English (original)</option>
            {languagesOffered().map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className={styles.credits}>Translation is not available in this browser.</p>
      )}
      <Section title="Sound" />
      {sound ? <Toggle label="Scene sound and music" on={sound.on} onChange={sound.toggle} /> : null}
      {canVibrate ? (
        <Toggle
          label="Vibration"
          on={settings.haptics}
          onChange={(haptics) => {
            updateSettings({ haptics });
            if (haptics) navigator.vibrate?.(40);
          }}
        />
      ) : null}
      <Stepper
        label="Music volume"
        value={settings.musicVolume}
        display={`${Math.round(settings.musicVolume * 100)}%`}
        limits={LIMITS.musicVolume}
        onChange={(musicVolume) => updateSettings({ musicVolume })}
      />
      <Stepper
        label="Sound volume"
        value={settings.soundVolume}
        display={`${Math.round(settings.soundVolume * 100)}%`}
        limits={LIMITS.soundVolume}
        onChange={(soundVolume) => updateSettings({ soundVolume })}
      />
      {fullscreen.supported ? (
        <Toggle
          label="Full screen"
          on={fullscreen.active}
          onChange={(on) => {
            // The choice is remembered: the reader opens in full screen next time, or not.
            updateSettings({ fullScreen: on });
            fullscreen.toggle();
          }}
        />
      ) : null}
      <Toggle
        label="Opening sting"
        on={settings.openingSting}
        onChange={(openingSting) => updateSettings({ openingSting })}
      />
      <p className={styles.credits}>
        Music by Kevin MacLeod (incompetech.com), CC BY 4.0. Thunder by Gregor Quendel, CC BY 4.0. Opening stings by
        AudioPapkin, Terry93D, and Qvantor (Freesound), CC0. Other sounds are CC0. Natural voices by Piper (MIT),
        trained on LibriVox recordings (public domain); Cori from the Hi-Fi TTS dataset by NVIDIA, CC BY 4.0.
        Pronunciation from misaki by hexgrad, Apache-2.0.
      </p>
      <button
        type="button"
        className={styles.reset}
        onClick={() => updateSettings({ ...DEFAULT_SETTINGS, layout: settings.layout })}
      >
        Reset to defaults
      </button>
    </ReaderSheet>
  );
}

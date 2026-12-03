"use client";

import { useCallback, useEffect } from "react";
import { updateSettings, useReaderSettings } from "@/lib/reading/settings";
import type { Track } from "@/lib/audio/library";
import type { FoleyId } from "@/lib/audio/textures";
import type { TextureId } from "@/lib/scene/mapping";
import { AmbientEngine } from "./AmbientEngine";
import type { Sting } from "./cues";

/** One engine for the whole page, so two soundscapes can never play over each other. */
let shared: AmbientEngine | null = null;
const engine = () => (shared ??= new AmbientEngine());

/** Plays a cue if sound is on (including the moment it is turned on); otherwise nothing. */
export const playCue = (sting: Sting) => engine().cue(sting);
/** A single sound the paragraph names; quiet when scene sound is off. */
export const playSpot = (file: string) => engine().spot(file);
/** How hard it rains in the text just read. */
export const setWeatherLevel = (level: number) => engine().setWeatherLevel(level);

/** Holds the scene sound back while the opening sting plays alone. */
export const holdSceneSound = (seconds: number) => engine().holdFor(seconds);

interface SoundRequest {
  texture: TextureId;
  music: Track | null;
  foley: FoleyId | null;
  volumes: { sounds: number; music: number };
  /** True while a voice is reading aloud: music and atmosphere step back. */
  ducked: boolean;
}

/**
 * Scene sound and music for the reader. On by default; turning it off (or on) is remembered.
 * It is separate from trailer sound. Browsers allow sound only after the reader has touched
 * the page, so when a book is opened directly the sound starts with the first tap. It
 * pauses when the page is hidden and stops when the reader leaves the book.
 */
export function useAmbientSound({ texture, music, foley, volumes, ducked }: SoundRequest) {
  const on = useReaderSettings().sceneSound;

  const toggle = useCallback(() => {
    if (on) {
      engine().stop();
      updateSettings({ sceneSound: false });
    } else {
      updateSettings({ sceneSound: true });
      engine().setVolumes(volumes);
      engine().setTexture(texture);
      engine().setMusic(music);
      engine().setFoley(foley);
      engine().setDucked(ducked);
      void engine().start();
    }
  }, [on, texture, music, foley, volumes, ducked]);

  // On by default: start as the book opens, or with the first tap if the browser waits for one.
  useEffect(() => {
    if (!on) return;
    void engine().start();
    const wake = () => {
      if (!engine().running) void engine().start();
    };
    document.addEventListener("pointerdown", wake, { capture: true });
    document.addEventListener("keydown", wake, { capture: true });
    return () => {
      document.removeEventListener("pointerdown", wake, { capture: true });
      document.removeEventListener("keydown", wake, { capture: true });
    };
  }, [on]);

  useEffect(() => {
    if (on) engine().setTexture(texture);
  }, [on, texture]);

  useEffect(() => {
    if (on) engine().setMusic(music);
  }, [on, music]);

  useEffect(() => {
    if (on) engine().setFoley(foley);
  }, [on, foley]);

  useEffect(() => {
    engine().setVolumes(volumes);
  }, [volumes]);

  useEffect(
    () => () => {
      shared?.dispose();
      shared = null;
    },
    [],
  );

  return { on, toggle };
}

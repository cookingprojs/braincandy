"use client";

import { useCallback, useEffect, useState } from "react";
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

interface SoundRequest {
  texture: TextureId;
  music: Track | null;
  foley: FoleyId | null;
  volumes: { sounds: number; music: number };
  /** True while a voice is reading aloud: music and atmosphere step back. */
  ducked: boolean;
}

/**
 * Scene sound and music for the reader. It is off until the reader turns it on (that tap is
 * also what lets the browser play audio), follows the scene with slow crossfades, and stops
 * when the reader leaves. Being on is not remembered between visits, so a book never opens
 * with sound playing.
 */
export function useAmbientSound({ texture, music, foley, volumes, ducked }: SoundRequest) {
  const [on, setOn] = useState(false);

  const toggle = useCallback(() => {
    if (on) {
      engine().stop();
      setOn(false);
    } else {
      engine().setVolumes(volumes);
      engine().setTexture(texture);
      engine().setMusic(music);
      engine().setFoley(foley);
      engine().setDucked(ducked);
      void engine().start();
      setOn(true);
    }
  }, [on, texture, music, foley, volumes, ducked]);

  useEffect(() => {
    engine().setDucked(ducked);
  }, [ducked]);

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

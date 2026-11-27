"use client";

import { useCallback, useEffect, useState } from "react";
import type { FoleyId } from "@/lib/audio/textures";
import type { TextureId } from "@/lib/scene/mapping";
import { AmbientEngine } from "./AmbientEngine";

/** One engine for the whole page, so two soundscapes can never play over each other. */
let shared: AmbientEngine | null = null;
const engine = () => (shared ??= new AmbientEngine());

/**
 * Scene sound for the reader. It is off until the reader turns it on (that tap is also what
 * lets the browser play audio), follows the scene's texture with slow crossfades, and stops
 * when the reader leaves. Being on is not remembered between visits, so a book never opens
 * with sound playing.
 */
export function useAmbientSound(sceneTexture: TextureId, volume: number, foley: FoleyId | null = null) {
  const [on, setOn] = useState(false);
  // A scene with no particular sound still gets a soft room tone, so turning sound on is
  // always heard.
  const texture: TextureId = sceneTexture === "none" ? "room" : sceneTexture;

  const toggle = useCallback(() => {
    if (on) {
      engine().stop();
      setOn(false);
    } else {
      engine().setVolume(volume);
      void engine().start(texture);
      setOn(true);
    }
  }, [on, texture, volume]);

  useEffect(() => {
    if (on) engine().setTexture(texture);
  }, [on, texture]);

  useEffect(() => {
    engine().setVolume(volume);
  }, [volume]);

  useEffect(() => {
    if (on) engine().setFoley(foley);
  }, [on, foley]);

  useEffect(
    () => () => {
      shared?.dispose();
      shared = null;
    },
    [],
  );

  return { on, toggle };
}

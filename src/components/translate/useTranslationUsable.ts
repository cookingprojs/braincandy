"use client";

import { useEffect, useState } from "react";
import { translationUsable } from "@/lib/translate/translator";

/** Whether translation can be offered here: false until the browser confirms it can translate. */
export function useTranslationUsable(): boolean {
  const [usable, setUsable] = useState(false);
  useEffect(() => {
    let live = true;
    void translationUsable().then((ok) => live && setUsable(ok));
    return () => {
      live = false;
    };
  }, []);
  return usable;
}

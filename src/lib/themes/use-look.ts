"use client";

import { useSyncExternalStore } from "react";
import type { ThemeLook } from "./themes";

/** The page's look (from `<html data-look>`), for client parts that are not given it. */
function subscribe(notify: () => void): () => void {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-look"] });
  return () => observer.disconnect();
}

export function useLook(): ThemeLook {
  return useSyncExternalStore(
    subscribe,
    () => (document.documentElement.dataset.look ?? "everyday") as ThemeLook,
    () => "everyday",
  );
}

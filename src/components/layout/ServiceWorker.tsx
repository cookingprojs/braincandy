"use client";

import { useEffect } from "react";

/** Registers the service worker that makes the app installable and downloaded books work offline. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Without it the site still works online; offline reading is simply unavailable.
    });
  }, []);
  return null;
}

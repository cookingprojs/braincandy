"use client";

import { useEffect } from "react";
import { refreshDownloadedPages } from "@/lib/library/downloads";

/** Registers the service worker that makes the app installable and downloaded books work offline. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => {
        // Downloaded books get today's reading page, a few seconds after the page settles.
        const timer = setTimeout(() => void refreshDownloadedPages().catch(() => undefined), 8000);
        return () => clearTimeout(timer);
      })
      .catch(() => {
        // Without it the site still works online; offline reading is simply unavailable.
      });
  }, []);
  return null;
}

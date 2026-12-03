"use client";

/**
 * Diagnostics for devices we cannot test on: opening any page with `?diagnose=1` turns them
 * on for the visit, and voice and translation events are sent to /api/diagnostics. Off
 * otherwise, so nothing is ever sent without that link.
 */
const KEY = "braincandy:diagnose";
let session = "";

function enabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("diagnose") === "1") window.sessionStorage.setItem(KEY, "1");
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function diagnose(event: string, detail: Record<string, unknown> = {}): void {
  if (!enabled()) return;
  session ||= Math.random().toString(36).slice(2, 10);
  void fetch("/api/diagnostics", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ session, event, detail: { ...detail, ua: navigator.userAgent.slice(0, 160) } }),
    keepalive: true,
  }).catch(() => undefined);
}

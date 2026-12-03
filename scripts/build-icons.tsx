/**
 * Builds the app icons from the logo drawing (src/components/brand/GhostLogo.tsx): an SVG
 * icon and PNGs for phones and the install prompt. Run with `npm run icons` after changing
 * the logo.
 */
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { renderToStaticMarkup } from "react-dom/server";
import { GhostLogoArt } from "../src/components/brand/GhostLogo";

const art = renderToStaticMarkup(<GhostLogoArt />);

/** The logo on the app's night background. `scale` is the share of the tile the ghost fills. */
function iconSvg(scale: number): string {
  const size = 512 * scale;
  const offset = (512 - size) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="bg" cx="50%" cy="35%" r="75%">
      <stop offset="0" stop-color="#3a2a66"/>
      <stop offset="1" stop-color="#0d0f1a"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#c9a7ff" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#c9a7ff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  <circle cx="256" cy="250" r="${200 * scale}" fill="url(#glow)"/>
  <svg x="${offset}" y="${offset}" width="${size}" height="${size}" viewBox="0 0 160 160">${art}</svg>
</svg>
`;
}

const icon = iconSvg(0.86);
// Maskable icons are cropped to a circle by some phones, so the ghost sits inside the safe zone.
const maskable = iconSvg(0.68).replace('rx="112"', 'rx="0"');
writeFileSync("public/icons/ghost-icon.svg", icon);

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [file, svg, size] of [
  ["ghost-192.png", icon, 192],
  ["ghost-512.png", icon, 512],
  ["ghost-apple-touch.png", maskable, 180],
  ["ghost-maskable-512.png", maskable, 512],
] as const) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`,
  );
  await page.screenshot({
    path: `public/icons/${file}`,
    omitBackground: true,
    clip: { x: 0, y: 0, width: size, height: size },
  });
}
await browser.close();
console.log("Icons written to public/icons");

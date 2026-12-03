"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { hanukkahNight, type ThemeLook } from "@/lib/themes/themes";
import styles from "./HolidayEdges.module.css";

/**
 * The festive details around the app's edges for each holiday, like Kiroween's cobweb and
 * pumpkins: a string of lights and falling snow for Christmas, a menorah lit for tonight's
 * night of Hanukkah, tibeb weaving and Adey Abeba flowers for Genna and Timkat, lanterns for
 * Lunar New Year, and diyas and marigolds for Diwali. Decoration only: they sit at the edges,
 * never over a book's words, and stay out of the reading pages. The ground pieces can be
 * tapped for a small wiggle. Original drawings.
 */
export function HolidayEdges({ look, stage = false }: { look: ThemeLook; stage?: boolean }) {
  const path = usePathname();
  // Around the app, never on the reading pages; on the stage, inside the stage's own frame.
  if (!stage && (path.startsWith("/read") || path.startsWith("/mine"))) return null;
  return (
    <div className={`${styles.edges} ${stage ? styles.onStage : ""} ${styles[look] ?? ""}`} aria-hidden="true">
      {look === "christmas" ? <Christmas /> : null}
      {look === "hanukkah" ? <Hanukkah /> : null}
      {look === "genna" ? <Genna /> : null}
      {look === "lunar" ? <Lunar /> : null}
      {look === "diwali" ? <Diwali /> : null}
    </div>
  );
}

function Wiggle({ className, children, viewBox }: { className?: string; children: React.ReactNode; viewBox: string }) {
  const [on, setOn] = useState(false);
  return (
    <svg
      className={`${className ?? ""} ${styles.tappable} ${on ? styles.wiggle : ""}`}
      viewBox={viewBox}
      onClick={() => setOn(true)}
      onAnimationEnd={() => setOn(false)}
    >
      {children}
    </svg>
  );
}

const LIGHTS = ["#e8433a", "#ffd36b", "#5fbf6f", "#7fb2ff", "#ff8fc8"];

function Christmas() {
  return (
    <>
      <svg className={styles.topString} viewBox="0 0 400 40" preserveAspectRatio="none">
        <path d="M0 6q50 22 100 4t100 4 100-4 100 4" className={styles.wire} />
        {Array.from({ length: 16 }, (_, i) => {
          const x = 12 + i * 24.5;
          const y = 10 + Math.sin((i / 15) * Math.PI * 4) * 5 + 4;
          return (
            <g key={i} className={styles.bulb} style={{ animationDelay: `${(i % 5) * 0.4}s` }}>
              <rect x={x - 1.5} y={y - 4} width="3" height="3" fill="#2a3a30" />
              <ellipse cx={x} cy={y + 2.5} rx="3.2" ry="4.6" fill={LIGHTS[i % LIGHTS.length]} />
            </g>
          );
        })}
      </svg>
      <div className={styles.snow} />
      <Wiggle className={styles.leftGround} viewBox="0 0 64 72">
        {/* A little tree with a star */}
        <path d="M32 8l-14 18h8l-12 16h8l-12 16h44l-12-16h8l-12-16h8z" fill="#2f7a46" />
        <rect x="28" y="58" width="8" height="10" fill="#7a4a24" />
        <path d="M32 2l2 5h5l-4 3 1.6 5-4.6-3-4.6 3 1.6-5-4-3h5z" fill="#ffd36b" />
        {[
          [26, 30, "#e8433a"],
          [38, 38, "#ffd36b"],
          [24, 48, "#7fb2ff"],
          [40, 52, "#e8433a"],
        ].map(([x, y, c]) => (
          <circle key={`${x}${y}`} cx={x as number} cy={y as number} r="2.6" fill={c as string} />
        ))}
      </Wiggle>
      <Wiggle className={styles.rightGround} viewBox="0 0 60 48">
        {/* Presents */}
        <rect x="4" y="18" width="26" height="26" rx="2" fill="#e8433a" />
        <rect x="15" y="18" width="4" height="26" fill="#ffd36b" />
        <path d="M17 18c-6-8-12-4-8 0M17 18c6-8 12-4 8 0" stroke="#ffd36b" strokeWidth="2.2" fill="none" />
        <rect x="32" y="26" width="22" height="18" rx="2" fill="#5fbf6f" />
        <rect x="41" y="26" width="4" height="18" fill="#f4f1e8" />
      </Wiggle>
    </>
  );
}

function Hanukkah() {
  const night = hanukkahNight();
  // Candles are lit from left to right on screen, the newest first, with the shamash in the middle.
  const lit = (i: number) => night > 0 && i < night;
  const xs = [6, 13, 20, 27, 41, 48, 55, 62];
  return (
    <>
      <div className={styles.stars} />
      <Wiggle className={styles.menorah} viewBox="0 0 68 64">
        <path
          d="M34 20v34M24 58h20M6 22v6a28 22 0 0 0 56 0v-6M13 22v6a21 16 0 0 0 42 0v-6M20 22v6a14 10 0 0 0 28 0v-6M27 22v6a7 5 0 0 0 14 0v-6"
          stroke="#c9d4ea"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        {xs.map((x, i) => (
          <g key={x}>
            <rect x={x - 1.5} y="12" width="3" height="10" rx="1" fill="#f1f4fb" />
            {lit(7 - i) ? <path className={styles.flame} d={`M${x} 4q3 4 0 7q-3-3 0-7z`} fill="#ffd36b" /> : null}
          </g>
        ))}
        <rect x="32.5" y="8" width="3" height="12" rx="1" fill="#f1f4fb" />
        <path className={styles.flame} d="M34 0q3 4 0 7q-3-3 0-7z" fill="#ffd36b" />
      </Wiggle>
      <Wiggle className={styles.rightGround} viewBox="0 0 40 48">
        {/* A dreidel */}
        <path d="M20 2v8" stroke="#c9d4ea" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M8 10h24v18l-12 18-12-18z" fill="#7fb2ff" />
        <path d="M8 10h24v18H8z" fill="#5d8fe0" />
        <path d="M16 15h8M24 15v8M16 23h8" stroke="#ffd36b" strokeWidth="2" fill="none" />
      </Wiggle>
    </>
  );
}

function Genna() {
  return (
    <>
      {/* A band of tibeb, the woven border of a netela */}
      <svg className={styles.tibeb} viewBox="0 0 120 12" preserveAspectRatio="none">
        <rect width="120" height="12" fill="#f8f1e2" opacity="0.9" />
        <rect y="2" width="120" height="1.6" fill="#2f8a3e" />
        <rect y="8.4" width="120" height="1.6" fill="#d8322a" />
        {Array.from({ length: 20 }, (_, i) => (
          <path key={i} d={`M${i * 6} 6l3-2.4 3 2.4-3 2.4z`} fill={i % 2 ? "#f2c230" : "#2f8a3e"} />
        ))}
      </svg>
      <Wiggle className={styles.leftGround} viewBox="0 0 60 60">
        {/* Adey Abeba, the yellow flowers of the season */}
        {[
          [16, 34],
          [34, 24],
          [44, 40],
        ].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            <path d="M0 4v22" stroke="#4a8a3a" strokeWidth="2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse key={a} cx="0" cy="-6" rx="2.4" ry="5" fill="#f2c230" transform={`rotate(${a})`} />
            ))}
            <circle r="3" fill="#8a5a16" />
          </g>
        ))}
      </Wiggle>
      <Wiggle className={styles.rightGround} viewBox="0 0 44 60">
        {/* A Meskel cross and a candle for the Genna night service */}
        <path
          d="M22 4v30M12 14h20M14 6l8 8 8-8M14 30l8-8 8 8"
          stroke="#f2c230"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="22" cy="18" r="3.4" fill="#f2c230" />
        <rect x="19" y="44" width="6" height="14" rx="1.5" fill="#f8f1e2" />
        <path className={styles.flame} d="M22 34q4 5 0 9q-4-4 0-9z" fill="#ffd36b" />
      </Wiggle>
    </>
  );
}

function Lantern({ x, delay }: { x: number; delay: number }) {
  return (
    <g className={styles.lantern} style={{ animationDelay: `${delay}s` }}>
      <path d={`M${x} 0v10`} stroke="#c99a3a" strokeWidth="1" />
      <rect x={x - 5} y="9" width="10" height="2.4" rx="1" fill="#ffcc4d" />
      <ellipse cx={x} cy="19" rx="10" ry="8.4" fill="#ff4d3d" />
      <path
        d={`M${x - 6} 12q-2 7 0 14M${x} 11v16M${x + 6} 12q2 7 0 14`}
        stroke="#c22a1f"
        strokeWidth="0.9"
        fill="none"
      />
      <rect x={x - 5} y="26.6" width="10" height="2.4" rx="1" fill="#ffcc4d" />
      <path d={`M${x} 29v7`} stroke="#ffcc4d" strokeWidth="1.4" />
    </g>
  );
}

function Lunar() {
  return (
    <>
      <svg className={styles.lanterns} viewBox="0 0 400 50" preserveAspectRatio="xMidYMin meet">
        {[30, 110, 290, 370].map((x, i) => (
          <Lantern key={x} x={x} delay={i * 0.7} />
        ))}
      </svg>
      <Wiggle className={styles.leftGround} viewBox="0 0 70 50">
        {/* A plum blossom branch */}
        <path d="M2 46q20-10 34-22t32-18" stroke="#5a3424" strokeWidth="3" fill="none" strokeLinecap="round" />
        {[
          [22, 33],
          [36, 23],
          [52, 13],
          [44, 26],
        ].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle key={a} cx="0" cy="-2.6" r="2.4" fill="#ffb3c4" transform={`rotate(${a})`} />
            ))}
            <circle r="1.2" fill="#ffcc4d" />
          </g>
        ))}
      </Wiggle>
      <Wiggle className={styles.rightGround} viewBox="0 0 48 40">
        {/* Gold coins and a red envelope */}
        <rect x="4" y="6" width="22" height="30" rx="2" fill="#e5332a" />
        <circle cx="15" cy="16" r="5" fill="#ffcc4d" />
        <circle cx="34" cy="30" r="8" fill="#ffcc4d" />
        <rect x="31" y="27" width="6" height="6" fill="#e5332a" />
        <circle cx="40" cy="16" r="5" fill="#f2b33a" />
      </Wiggle>
    </>
  );
}

function Diya({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-12 22q12 12 24 0z" fill="#c8611e" />
      <path d="M-12 22q12 6 24 0" stroke="#ffc94d" strokeWidth="1.4" fill="none" />
      <path className={styles.flame} d="M0 6q4 6 0 13q-4-7 0-13z" fill="#ffa41b" />
      <path d="M0 11q1.6 3 0 6q-1.6-3 0-6z" fill="#fff1b0" />
    </g>
  );
}

function Diwali() {
  return (
    <>
      {/* A marigold garland */}
      <svg className={styles.topString} viewBox="0 0 400 40" preserveAspectRatio="none">
        {Array.from({ length: 40 }, (_, i) => {
          const x = 5 + i * 10;
          const y = 6 + Math.abs(Math.sin((i / 39) * Math.PI * 3)) * 16;
          return <circle key={i} cx={x} cy={y} r="5" fill={i % 3 === 0 ? "#ff6f1a" : "#ffb21b"} />;
        })}
      </svg>
      <div className={styles.sparkles} />
      <Wiggle className={styles.leftGround} viewBox="0 0 64 64">
        {/* A rangoli */}
        <circle cx="32" cy="32" r="28" fill="#ff6fa8" />
        <circle cx="32" cy="32" r="20" fill="#ffc94d" />
        {Array.from({ length: 8 }, (_, i) => (
          <ellipse key={i} cx="32" cy="16" rx="4" ry="8" fill="#7b5cff" transform={`rotate(${i * 45} 32 32)`} />
        ))}
        <circle cx="32" cy="32" r="6" fill="#5fbf6f" />
      </Wiggle>
      <Wiggle className={styles.rightGround} viewBox="-14 0 68 36">
        <Diya x={0} />
        <Diya x={28} />
      </Wiggle>
    </>
  );
}

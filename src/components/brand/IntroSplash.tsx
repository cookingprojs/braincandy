"use client";

import { useState } from "react";
import { GhostLogoArt } from "./GhostLogo";
import styles from "./IntroSplash.module.css";

const KEY = "braincandy:intro";

/**
 * Runs before the page paints: the opening animation plays once per visit, so a script marks
 * it seen and later page loads in the same visit skip it.
 */
export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("${KEY}"))document.documentElement.dataset.intro="seen";else sessionStorage.setItem("${KEY}","1")}catch(e){document.documentElement.dataset.intro="seen"}`;

/**
 * The opening animation, about two and a half seconds, once per visit: the ghost logo pops
 * in, shakes its head with its mouth open while "BOOOO" tumbles out, then smiles as its
 * candy bounces into its arms, and the screen fades to the app. It is plain CSS, so the page
 * underneath loads at the same time and never waits; a tap skips it, and with reduced
 * motion it is a still logo that fades.
 */
export function IntroSplash() {
  const [skipped, setSkipped] = useState(false);
  if (skipped) return null;
  return (
    <div className={styles.splash} aria-hidden="true" onClick={() => setSkipped(true)}>
      <div className={styles.stage}>
        <svg className={styles.ghost} viewBox="0 0 160 160" width="168" height="168">
          <GhostLogoArt
            parts={{ head: styles.head, smile: styles.smile, openMouth: styles.mouth, candy: styles.candy }}
          />
        </svg>
        <div className={styles.boo}>
          {"BOOOO".split("").map((letter, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </div>
      </div>
      <p className={styles.name}>
        Brain<span>Candy</span>
      </p>
    </div>
  );
}

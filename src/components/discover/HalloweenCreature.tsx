"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HalloweenCreature.module.css";

/**
 * Small original Halloween creatures for the Kiroween feed. Each card gets one, peeking from
 * beside the cover, so scrolling keeps turning up something new. Tapping makes it react.
 * They are decoration only: hidden from screen readers, out of the keyboard order, and never
 * placed over text or controls.
 */
export const CREATURES = ["ghost", "cat", "spider", "bat", "owl", "cauldron", "hand", "hat"] as const;
export type Creature = (typeof CREATURES)[number];

function Drawing({ creature }: { creature: Creature }) {
  switch (creature) {
    case "ghost":
      return (
        <svg viewBox="0 0 48 56">
          <path className={styles.ghostBody} d="M24 4C13 4 7 13 7 24v26l6-5 5 5 6-5 6 5 5-5 6 5V24C41 13 35 4 24 4z" />
          <circle className={styles.eye} cx="18" cy="24" r="3" />
          <circle className={styles.eye} cx="30" cy="24" r="3" />
          <ellipse className={styles.eye} cx="24" cy="33" rx="3" ry="4" />
          <text className={styles.boo} x="24" y="2" textAnchor="middle">
            boo!
          </text>
        </svg>
      );
    case "cat":
      return (
        <svg viewBox="0 0 56 48">
          <path className={styles.catTail} d="M44 40c8-2 10-10 6-18" />
          <path className={styles.catBody} d="M10 44c0-12 6-20 16-20s16 8 16 20z" />
          <path className={styles.catBody} d="M14 26l-2-12 8 6h12l8-6-2 12c0 6-6 10-12 10s-12-4-12-10z" />
          <ellipse className={styles.catEye} cx="21" cy="25" rx="2" ry="3" />
          <ellipse className={styles.catEye} cx="31" cy="25" rx="2" ry="3" />
        </svg>
      );
    case "spider":
      return (
        <svg viewBox="0 0 40 72">
          <path className={styles.thread} d="M20 0v40" />
          <g className={styles.spiderBody}>
            <path className={styles.legs} d="M14 46l-8-6M14 50l-10 0M14 54l-8 6M26 46l8-6M26 50l10 0M26 54l8 6" />
            <circle className={styles.spiderFill} cx="20" cy="50" r="8" />
            <circle className={styles.spiderEye} cx="17" cy="48" r="1.5" />
            <circle className={styles.spiderEye} cx="23" cy="48" r="1.5" />
          </g>
        </svg>
      );
    case "bat":
      return (
        <svg viewBox="0 0 48 52">
          <path className={styles.perch} d="M4 4h40" />
          <g className={styles.hangingBat}>
            <path
              className={styles.batWing}
              d="M24 8v4c-6 0-12 6-14 14 4-2 8-2 10 2 1-3 3-4 4-4s3 1 4 4c2-4 6-4 10-2-2-8-8-14-14-14z"
            />
            <circle className={styles.batEye} cx="21" cy="20" r="1.4" />
            <circle className={styles.batEye} cx="27" cy="20" r="1.4" />
          </g>
        </svg>
      );
    case "owl":
      return (
        <svg viewBox="0 0 48 56">
          <path className={styles.branch} d="M2 50h44" />
          <g className={styles.owlHead}>
            <path className={styles.owlBody} d="M10 48c-2-14 0-30 6-36l4 6h8l4-6c6 6 8 22 6 36z" />
            <circle className={styles.owlEyeRing} cx="19" cy="26" r="6" />
            <circle className={styles.owlEyeRing} cx="29" cy="26" r="6" />
            <circle className={`${styles.owlPupil} ${styles.blink}`} cx="19" cy="26" r="2.5" />
            <circle className={`${styles.owlPupil} ${styles.blink}`} cx="29" cy="26" r="2.5" />
            <path className={styles.beak} d="M22 32l2 4 2-4z" />
          </g>
        </svg>
      );
    case "cauldron":
      return (
        <svg viewBox="0 0 56 52">
          <circle className={`${styles.bubble} ${styles.bubbleOne}`} cx="22" cy="14" r="3" />
          <circle className={`${styles.bubble} ${styles.bubbleTwo}`} cx="32" cy="10" r="2" />
          <circle className={`${styles.bubble} ${styles.bubbleThree}`} cx="28" cy="18" r="2.5" />
          <ellipse className={styles.brew} cx="28" cy="22" rx="18" ry="4" />
          <path className={styles.pot} d="M8 22c0 16 8 24 20 24s20-8 20-24z" />
          <path className={styles.potFeet} d="M16 46l-3 4M40 46l3 4" />
        </svg>
      );
    case "hand":
      return (
        <svg viewBox="0 0 40 56">
          <g className={styles.wave}>
            <path className={styles.bone} d="M20 54V30M14 30V14M20 30V10M26 30V13M31 32l4-12M10 34l-4-10" />
            <circle className={styles.knuckle} cx="14" cy="14" r="1.6" />
            <circle className={styles.knuckle} cx="20" cy="10" r="1.6" />
            <circle className={styles.knuckle} cx="26" cy="13" r="1.6" />
          </g>
        </svg>
      );
    case "hat":
      return (
        <svg viewBox="0 0 56 48">
          <path className={styles.hatBrim} d="M4 40c10 6 38 6 48 0-8-3-40-3-48 0z" />
          <path className={styles.hatCone} d="M16 39c4-14 8-28 22-34-4 8-6 20-4 34z" />
          <path className={styles.hatBand} d="M17 35c6 2 12 2 17 0v-4c-5 2-11 2-16 0z" />
          <path
            className={`${styles.sparkle} ${styles.sparkleOne}`}
            d="M46 10l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"
          />
          <path
            className={`${styles.sparkle} ${styles.sparkleTwo}`}
            d="M8 14l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"
          />
        </svg>
      );
  }
}

/**
 * Picks the creature for a card by its position in the feed. Stepping by 3 through 8
 * creatures visits all of them before any repeats, and neighbours always differ.
 */
export function creatureFor(index: number): Creature {
  return CREATURES[(index * 3) % CREATURES.length]!;
}

export function HalloweenCreature({ index, placement = "card" }: { index: number; placement?: "card" | "inline" }) {
  const creature = creatureFor(index);
  const ref = useRef<HTMLButtonElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [reacting, setReacting] = useState(false);

  // Appear with a small entrance the first time the card scrolls into view.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!reacting) return;
    const timer = setTimeout(() => setReacting(false), 1600);
    return () => clearTimeout(timer);
  }, [reacting]);

  const side = placement === "inline" ? styles.inline : index % 2 === 0 ? styles.right : styles.left;
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      className={`${styles.creature} ${styles[creature]} ${side} ${visible ? styles.visible : ""} ${reacting ? styles.react : ""}`}
      onClick={() => setReacting(true)}
    >
      <Drawing creature={creature} />
    </button>
  );
}

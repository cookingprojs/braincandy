"use client";

import { HeadingDecor } from "@/components/brand/HeadingDecor";
import Link from "next/link";
import { Share2 } from "@/components/brand/icons";
import { useState } from "react";
import { CandyIcon } from "@/components/brand/CandyIcon";
import { isOwnBook } from "@/lib/library/own-books";
import { Crown } from "@/components/brand/icons";
import {
  crowned,
  MILESTONES,
  milestoneProgress,
  pagesFor,
  treatsFor,
  useTreats,
  wordsForTreats,
} from "@/lib/reading/treats";
import styles from "./ProfileView.module.css";

/**
 * The reader's Trick or Treat profile, kept in this browser: treats earned, pages read,
 * milestones, and finished books, with a way to share it. Nothing here can be lost.
 */
export function ProfileView() {
  const state = useTreats();
  const [note, setNote] = useState("");
  const treats = treatsFor(state.words);
  const { reached, next } = milestoneProgress(treats);
  const books = Object.entries(state.books).sort((a, b) => b[1].words - a[1].words);
  const finished = books.filter(([, b]) => b.finished);

  const share = async () => {
    const title = reached.at(-1)?.name ?? "Reading on BrainCandy";
    const text = `${title}: ${treats} treats and ${pagesFor(state.words)} pages read on BrainCandy${
      finished.length ? `, ${finished.length} ${finished.length === 1 ? "book" : "books"} finished` : ""
    }.`;
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ title: "My BrainCandy treats", text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setNote("Copied to share.");
      }
    } catch {
      // The reader closed the share sheet; nothing to do.
    }
  };

  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="treats-title">
        {crowned(treats) ? <Crown className={styles.crown} aria-label="Candy Crown" size={44} /> : null}
        <CandyIcon size={56} />
        <h1 id="treats-title" className={styles.count}>
          {treats} <span>treats</span>
        </h1>
        <p className={styles.sub}>
          {pagesFor(state.words)} pages read · {finished.length} {finished.length === 1 ? "book" : "books"} finished
        </p>
        <p className={styles.sub}>{wordsForTreats(treats + 1) - state.words} more words to the next treat</p>
        {next ? (
          <div className={styles.next}>
            <span>
              Next: <strong>{next.name}</strong> at {next.treats} treats
            </span>
            <span className={styles.bar} aria-hidden="true">
              <span style={{ width: `${Math.min(100, (treats / next.treats) * 100)}%` }} />
            </span>
          </div>
        ) : null}
        <button type="button" className={styles.share} onClick={share}>
          <Share2 aria-hidden="true" size={18} /> Share
        </button>
        <p className={styles.note} aria-live="polite">
          {note}
        </p>
      </section>

      <section aria-labelledby="milestones-title">
        <h2 id="milestones-title" className={styles.heading}>
          Milestones
          <HeadingDecor text="Milestones" />
        </h2>
        <ul className={styles.milestones}>
          {MILESTONES.map((m) => (
            <li key={m.name} className={reached.includes(m) ? styles.reached : undefined}>
              <CandyIcon size={20} />
              <span>{m.name}</span>
              <span className={styles.need}>{m.treats}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="books-title">
        <h2 id="books-title" className={styles.heading}>
          Your books
          <HeadingDecor text="Your books" />
        </h2>
        {books.length === 0 ? (
          <p className={styles.empty}>
            Reading earns treats: the first comes after a few lines, and each one after asks a little more.{" "}
            <Link href="/">Find a book</Link> to start.
          </p>
        ) : (
          <ul className={styles.books}>
            {books.map(([id, b]) => (
              <li key={id}>
                <Link href={`/${isOwnBook(id) ? "mine" : "read"}/${encodeURIComponent(id)}`}>{b.title}</Link>
                <span>
                  {b.author} · {treatsFor(b.words)} treats{b.finished ? " · finished" : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className={styles.fine}>Treats are kept in this browser. They never expire and are never taken away.</p>
    </main>
  );
}

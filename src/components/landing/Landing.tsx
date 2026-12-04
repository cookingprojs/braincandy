"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Creatures } from "./Creatures";
import { PullSwitch } from "./PullSwitch";
import { WitchGhost } from "./WitchGhost";
import styles from "./Landing.module.css";

/** Set to the YouTube link once the demo video is published; the page shows it then. */
export const DEMO_VIDEO_ID = "";

const SHOTS = [
  {
    src: "/landing/feed.jpg",
    alt: "The phone home: a book trailer playing, with likes, comments and Start reading",
    caption: "Trailers lead you to books",
    phone: true,
  },
  {
    src: "/landing/candy.jpg",
    alt: "Candy mode: a passage of Dracula on a night stage, with a train and its passenger",
    caption: "Candy turns the page into a stage",
    phone: true,
  },
  {
    src: "/landing/kids.jpg",
    alt: "A kids' book in Candy: a picture-book playroom with a rainbow, a teddy and the cast",
    caption: "A picture-book stage for kids",
    phone: true,
  },
  {
    src: "/landing/reader.jpg",
    alt: "Scroll reading with the sentence being narrated highlighted",
    caption: "Read, or listen as it highlights",
    phone: true,
  },
  {
    src: "/landing/narrator.jpg",
    alt: "Reading settings: the narrator list with a natural voice and its Download voice button",
    caption: "For the best experience, download a natural narrator voice",
    phone: true,
  },
  {
    src: "/landing/translate.jpg",
    alt: "Reading settings: Read in, to translate the book into another language",
    caption: "Read it in your language, in one tap",
    phone: true,
  },
  {
    src: "/landing/audio.jpg",
    alt: "The reader's menu: link your own audiobook or playlist to the book",
    caption: "Bring your own audiobook or playlist",
    phone: true,
  },
  {
    src: "/landing/comments.jpg",
    alt: "Comments on a book, with a spoiler checkbox before posting",
    caption: "Talk it over with other readers, spoilers hidden",
    phone: true,
  },
  {
    src: "/landing/library.jpg",
    alt: "The Library: your own books with Add a book",
    caption: "Bring your own books",
    phone: true,
  },
  {
    src: "/landing/home.jpg",
    alt: "The desktop home: a featured trailer and rows of book covers",
    caption: "A home made for browsing",
    phone: false,
  },
];

const CARDS = [
  {
    title: "Impact",
    text: "Answers falling reading engagement with something concrete: books children want to come back to.",
  },
  {
    title: "Implementation",
    text: "Book discovery, reading, narration, animation, sound and rewards, stitched into one app.",
  },
  { title: "Design", text: "A theatre for the story, not another ebook screen." },
  { title: "Innovation", text: "Takes the hooks of entertainment apps and points them at reading." },
  { title: "Presentation", text: "A playable demo on YouTube, and the app itself, free to open." },
];

/** Opening the app from here also marks the landing page as seen, so "/" opens the app next time. */
function markWelcomed() {
  document.cookie = "bc_welcomed=1; path=/; max-age=31536000; samesite=lax";
}

export function Landing() {
  const [light, setLight] = useState(false);
  const page = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const openApp = () => {
    markWelcomed();
    router.push("/");
  };
  return (
    <main ref={page} className={styles.page} data-light={light || undefined}>
      <PullSwitch on={light} onToggle={() => setLight((l) => !l)} />
      <Creatures light={light} page={page} />

      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker} data-hide>
            BrainCandy
          </p>
          <h1 className={styles.tagline}>Make books feel like a treat again.</h1>
          <p className={styles.lede}>
            BrainCandy brings together literature, animation, theatre, streaming entertainment and digital reading for
            an entirely different way to experience books.
          </p>
          <button type="button" className={styles.cta} onClick={openApp} data-hide>
            Open the app
          </button>
        </div>
        <div className={styles.heroArt} data-hide>
          <WitchGhost />
        </div>
      </section>

      <section className={styles.shots} aria-labelledby="look">
        <h2 id="look" className={styles.heading}>
          Take a look
        </h2>
        <div className={styles.shotGrid}>
          {SHOTS.map((s) => (
            <figure key={s.src} className={`${styles.shot} ${s.phone ? styles.phone : styles.desktop}`} data-hide>
              {/* eslint-disable-next-line @next/next/no-img-element -- static screenshots, already sized. */}
              <img src={s.src} alt={s.alt} loading="lazy" decoding="async" />
              <figcaption>{s.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className={styles.cards} aria-labelledby="know">
        <h2 id="know" className={styles.heading}>
          Things you might want to know
        </h2>
        <div className={styles.cardGrid}>
          {CARDS.map((c) => (
            <article key={c.title} className={styles.card} data-hide>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
        {DEMO_VIDEO_ID ? (
          <div className={styles.video} data-hide>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${DEMO_VIDEO_ID}`}
              title="BrainCandy demo video"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              {...{ credentialless: "" }}
            />
          </div>
        ) : null}
      </section>

      <footer className={styles.footer} data-hide>
        <p>
          Made for the <strong>Kiroween 2026</strong> hackathon, and the start of a much bigger project.
        </p>
        <p className={styles.small}>Free and open source under the MIT license.</p>
        <button type="button" className={styles.ctaSmall} onClick={openApp}>
          Open the app
        </button>
      </footer>
    </main>
  );
}

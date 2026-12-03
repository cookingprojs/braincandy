import Link from "next/link";
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  Headphones,
  Languages,
  Highlighter,
  Search,
  TableOfContents,
  Type,
  Volume2,
  VolumeX,
} from "@/components/brand/icons";
import type { ReaderLayout } from "@/lib/reading/settings";
import { ModeWheel } from "./ModeWheel";
import styles from "./Reader.module.css";

interface ReaderToolbarProps {
  title: string;
  chapterTitle?: string;
  hidden: boolean;
  /** Whether the current place is bookmarked. */
  marked: boolean;
  /** False until the book's text is on screen. */
  ready: boolean;
  following: boolean;
  /** Perform mode moves through the book by itself, so follow-along is not offered there. */
  canFollow: boolean;
  soundOn: boolean;
  /** Narration with device voices, offered where the browser can speak. */
  canListen: boolean;
  listening: boolean;
  onListen: () => void;
  /** One-tap translation, offered where the browser can translate on the device. */
  canTranslate: boolean;
  translating: boolean;
  onTranslate: () => void;
  onContents: () => void;
  onSearch: () => void;
  onBookmark: () => void;
  onFollow: () => void;
  onSound: () => void;
  onSettings: () => void;
  layout: ReaderLayout;
  onLayout: (layout: ReaderLayout) => void;
}

/**
 * The reader's top bar: back, book and chapter title, and the reading tools. On phones the
 * less used tools (search, bookmark, listen, follow along, translate) move into the Menu panel.
 */
export function ReaderToolbar({
  title,
  chapterTitle,
  hidden,
  marked,
  ready,
  following,
  canFollow,
  soundOn,
  canListen,
  listening,
  onListen,
  canTranslate,
  translating,
  onTranslate,
  onContents,
  onSearch,
  onBookmark,
  onFollow,
  onSound,
  onSettings,
  layout,
  onLayout,
}: ReaderToolbarProps) {
  return (
    <header className={`${styles.toolbar} ${hidden ? styles.toolbarHidden : ""}`}>
      <Link href="/" className={styles.back} aria-label="Back to discover">
        <ChevronLeft aria-hidden="true" size={22} />
      </Link>
      <div className={styles.heading}>
        <span className={styles.bookTitle}>{title}</span>
        {chapterTitle ? <span className={styles.chapterTitle}>{chapterTitle}</span> : null}
      </div>
      <button
        type="button"
        className={styles.toolButton}
        onClick={onContents}
        aria-label="Menu"
        title="Menu: contents, bookmarks, and reading tools"
      >
        <TableOfContents aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        className={`${styles.toolButton} ${styles.secondary}`}
        onClick={onSearch}
        disabled={!ready}
        aria-label="Search in book"
        title="Search in book"
      >
        <Search aria-hidden="true" size={20} />
      </button>
      <button
        type="button"
        className={`${styles.toolButton} ${styles.secondary}`}
        onClick={onBookmark}
        disabled={!ready}
        aria-pressed={marked}
        aria-label="Bookmark this place"
        title={marked ? "Remove bookmark" : "Bookmark this place"}
      >
        {marked ? <BookmarkCheck aria-hidden="true" size={20} /> : <Bookmark aria-hidden="true" size={20} />}
      </button>
      {canFollow && canListen ? (
        <button
          type="button"
          className={`${styles.toolButton} ${styles.secondary}`}
          onClick={onListen}
          disabled={!ready}
          aria-pressed={listening}
          aria-label="Listen"
          title={listening ? "Stop listening" : "Listen: read aloud with highlighting"}
        >
          <Headphones aria-hidden="true" size={20} />
        </button>
      ) : null}
      {canFollow ? (
        <button
          type="button"
          className={`${styles.toolButton} ${styles.secondary}`}
          onClick={onFollow}
          disabled={!ready}
          aria-pressed={following}
          aria-label="Follow along"
          title="Follow along"
        >
          <Highlighter aria-hidden="true" size={20} />
        </button>
      ) : null}
      {canTranslate ? (
        <button
          type="button"
          className={`${styles.toolButton} ${styles.secondary}`}
          onClick={onTranslate}
          disabled={!ready}
          aria-pressed={translating}
          aria-label="Translate"
          title={translating ? "Hide translation" : "Translate"}
        >
          <Languages aria-hidden="true" size={20} />
        </button>
      ) : null}
      <button
        type="button"
        className={styles.toolButton}
        onClick={onSound}
        disabled={!ready}
        aria-pressed={soundOn}
        aria-label="Scene sound"
        title={soundOn ? "Turn scene sound off" : "Turn scene sound on"}
      >
        {soundOn ? <Volume2 aria-hidden="true" size={20} /> : <VolumeX aria-hidden="true" size={20} />}
      </button>
      <ModeWheel layout={layout} onChange={onLayout} />
      <button
        type="button"
        className={styles.toolButton}
        onClick={onSettings}
        aria-label="Reading settings"
        title="Reading settings"
      >
        <Type aria-hidden="true" size={20} />
      </button>
    </header>
  );
}

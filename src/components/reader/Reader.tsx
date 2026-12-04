"use client";

import { setStudioBook, studioBookOf, useNarrator } from "@/lib/audio/studio";
import { diagnose } from "@/lib/diagnostics";
import { bookCharacter } from "@/lib/scene/character";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, Headphones, Highlighter, Languages, Search } from "@/components/brand/icons";
import {
  holdSceneSound,
  playCue,
  playSpot,
  setWeatherLevel,
  useAmbientSound,
} from "@/components/audio/useAmbientSound";
import { pickSpot, rainStrength, SPOT_FILES } from "@/lib/audio/spots";
import { playOpeningSting, preloadOpeningSting, STING_SECONDS } from "@/components/audio/openingSting";
import { useScore } from "@/components/audio/useScore";
import { useSpeechSupported } from "@/lib/audio/speech";
import { TranslationContext } from "@/components/translate/TranslationContext";
import { defaultTarget, languagesOffered, prepareTranslation, translationPlan } from "@/lib/translate/translator";
import { TranslationDownloadSheet, type DownloadState } from "@/components/translate/TranslationDownloadSheet";
import { useTranslationUsable } from "@/components/translate/useTranslationUsable";
import type { FoleyId } from "@/lib/audio/textures";
import { chapterScenes, sceneAt } from "@/lib/scene/chapter-scenes";
import { excerptOf, useBookmarks } from "@/lib/reading/bookmarks";
import { loadProgress } from "@/lib/reading/progress";
import { AUDIOBOOK_NARRATOR, LIMITS, NO_NARRATOR, updateSettings, useReaderSettings } from "@/lib/reading/settings";
import { useFullscreen } from "./useFullscreen";
import { BookAudioSection, MediaDock, useBookAudio, type DockKind } from "./BookAudio";
import { naturalDownloaded, naturalVoiceFor, prepareAhead, prepareNaturalVoice } from "@/lib/audio/natural";
import { firstSentenceFrom, nextSentence, sentenceAt, type SentencePosition } from "@/lib/reading/position";
import { ContentsPanel } from "./ContentsPanel";
import { SearchPanel } from "./SearchPanel";
import { isOwnBook } from "@/lib/library/own-books";
import { FollowAlongBar } from "./FollowAlongBar";
import { PageView } from "./PageView";
import { PerformView } from "./perform/PerformView";
import { ReaderSettingsPanel } from "./ReaderSettingsPanel";
import { ReaderToolbar } from "./ReaderToolbar";
import { ScrollView } from "./ScrollView";
import type { BlockPosition, OpenTarget, ReaderViewHandle } from "./readerView";
import { useAutoHide } from "./useAutoHide";
import { useBookChapters } from "./useBookChapters";
import { useFollowAlong } from "./useFollowAlong";
import { useReadingProgress } from "./useReadingProgress";
import { useTreatCredit } from "./useTreatCredit";
import { MilestoneChip } from "./MilestoneChip";
import styles from "./Reader.module.css";

interface ReaderProps {
  bookId: string;
  title: string;
  author: string;
  /** A children's book: the Candy stage plays in bright picture-book colours. */
  kids?: boolean;
}

/**
 * The reader: toolbar, settings, follow-along, and the reading mode chosen in settings
 * (scroll or pages). Both modes share one reading position, which is saved in the browser
 * and restored on the next visit, so switching modes or coming back keeps the place.
 */
/** Spot sounds are never closer together than this. */
const SPOT_GAP_MS = 6000;
/** Two taps this close together are a double tap. */
const DOUBLE_TAP_MS = 320;
/** Each double tap makes the text this many pixels larger. */
const TEXT_STEP = 3;

export function Reader({ bookId, title, author, kids = false }: ReaderProps) {
  const { chapters, contents, state, storyStart, openAt, openAtStart, appendNext, finished } = useBookChapters(bookId);
  const settings = useReaderSettings();
  const { hidden, onPageTap, setVisible } = useAutoHide();
  const [panel, setPanel] = useState<"settings" | "contents" | "search" | null>(null);
  // A sheet closing clears the panel only if it is still the one shown (a Menu tool may open another).
  const closePanel = (which: "settings" | "contents" | "search") => setPanel((p) => (p === which ? null : p));
  const { bookmarks, add: addBookmark, remove: removeBookmark } = useBookmarks(bookId);
  const { current, onPosition } = useReadingProgress(bookId, { title, author });
  const [target, setTarget] = useState<OpenTarget | null>(null);
  const [shownLayout, setShownLayout] = useState(settings.layout);
  const view = useRef<ReaderViewHandle | null>(null);
  const follow = useFollowAlong(chapters, view, finished);
  const canSpeak = useSpeechSupported();
  const canTranslate = useTranslationUsable();
  const [translating, setTranslating] = useState(false);
  const offered = canTranslate ? languagesOffered() : [];
  const translateTo =
    settings.translateTo && (!canTranslate || offered.some((l) => l.code === settings.translateTo))
      ? settings.translateTo
      : canTranslate
        ? defaultTarget()
        : "es";
  const translation = useMemo(() => ({ on: translating, target: translateTo }), [translating, translateTo]);
  // A language that needs a model on this device asks first; the download runs here, so
  // closing the prompt does not stop it.
  const [download, setDownload] = useState<{
    target: string;
    megabytes: number;
    state: DownloadState;
    open: boolean;
  } | null>(null);
  const startDownload = () => {
    if (!download) return;
    const target = download.target;
    setDownload({ ...download, state: { kind: "loading", share: 0 } });
    void prepareTranslation(target, (share) =>
      setDownload((d) =>
        d?.target === target && d.state.kind === "loading" ? { ...d, state: { kind: "loading", share } } : d,
      ),
    ).then((ok) => {
      if (ok) {
        setDownload(null);
        setTranslating(true);
      } else setDownload((d) => (d?.target === target ? { ...d, open: true, state: { kind: "failed" } } : d));
    });
  };
  const turnTranslationOn = useCallback(async (target: string) => {
    const plan = await translationPlan(target);
    if (plan.kind === "device" && !plan.downloaded) {
      setTranslating(false);
      setDownload((d) =>
        d?.target === target && d.state.kind === "loading"
          ? { ...d, open: true }
          : { target, megabytes: plan.megabytes, state: { kind: "ask" }, open: true },
      );
      return;
    }
    if (plan.kind === "none") {
      setTranslating(false);
      setDownload({ target, megabytes: 0, state: { kind: "unavailable" }, open: true });
      return;
    }
    // The browser downloads a built-in language once, and only after the reader's tap. If
    // its translator fails to start (some phones), the reader is offered the device model.
    setTranslating(true);
    if (plan.kind === "built-in")
      void prepareTranslation(target).then(async (ok) => {
        if (ok) return;
        const next = await translationPlan(target);
        if (next.kind === "device" && !next.downloaded) {
          setTranslating(false);
          setDownload({ target, megabytes: next.megabytes, state: { kind: "ask" }, open: true });
        }
      });
  }, []);
  const toggleTranslation = () => {
    diagnose("translate-tap", { translating, target: translateTo, usable: canTranslate });
    if (translating) setTranslating(false);
    else void turnTranslationOn(translateTo);
  };
  /** From the "Read in" list: null is the book's own English, a code translates into it. */
  const chooseTranslation = (code: string | null) => {
    if (code === null) return setTranslating(false);
    if (code !== translateTo) updateSettings({ translateTo: code });
    if (!translating) void turnTranslationOn(code);
  };
  // Choosing another language while translating checks whether it needs a download.
  const shownTarget = useRef(translateTo);
  useEffect(() => {
    if (shownTarget.current === translateTo) return;
    shownTarget.current = translateTo;
    if (!translating) return;
    const timer = setTimeout(() => void turnTranslationOn(translateTo));
    return () => clearTimeout(timer);
  }, [translateTo, translating, turnTranslationOn]);
  const milestone = useTreatCredit({ id: bookId, title, author }, chapters, current, contents.length);
  // The scene at the reader's place chooses the sound texture, in every reading mode.
  // What kind of book this is (a story, a dark tale, or one that talks to the reader), from
  // its opening, so the stage, sound, and music fit it.
  const character = useMemo(() => bookCharacter(chapters.slice(0, 3)), [chapters]);
  const scenes = useMemo(() => chapterScenes(chapters, character), [chapters, character]);
  const texture = sceneAt(scenes, current)?.outputs.texture ?? "none";
  const performing = settings.layout === "perform";
  // In Perform, the shot on stage adds the sound of what the figures are doing.
  const [foley, setFoley] = useState<FoleyId | null>(null);
  // Music follows the mood of the passage, falls silent at scene breaks, and marks turns.
  const { music } = useScore({
    chapters,
    scenes,
    current,
    lastChapter: contents.length - 1,
    cue: playCue,
    character,
    kids,
  });
  // The reader's own audiobook or playlist; while it is open, BrainCandy's music steps aside.
  const bookAudio = useBookAudio(bookId, isOwnBook(bookId));
  const [dock, setDock] = useState<DockKind | null>(null);
  // The narrator: the book's studio narration where it has one, a voice on the device, the
  // reader's own audiobook, or none at all.
  useEffect(() => {
    setStudioBook(isOwnBook(bookId) ? null : bookId);
    return () => setStudioBook(null);
  }, [bookId]);
  const narrator = useNarrator();
  const studioNarrator = studioBookOf(narrator) !== null;
  const audiobookNarrator = narrator === AUDIOBOOK_NARRATOR && Boolean(bookAudio.audio);
  const deviceNarrator = narrator !== NO_NARRATOR && narrator !== AUDIOBOOK_NARRATOR;
  const canListen = audiobookNarrator || studioNarrator || (canSpeak && deviceNarrator);
  const listen = () => {
    if (audiobookNarrator) return setDock(dock === "audiobook" ? null : "audiobook");
    if (follow.active && follow.narrating) follow.stop();
    else follow.listen();
  };
  const volumes = useMemo(
    () => ({ sounds: settings.soundVolume, music: dock ? 0 : settings.musicVolume }),
    [settings.soundVolume, settings.musicVolume, dock],
  );
  // A reading voice in any mode: music and atmosphere step back under it.
  const voiceReading =
    (follow.active && follow.narrating) ||
    (performing && settings.candyNarration && (canSpeak || studioNarrator) && deviceNarrator);
  const sound = useAmbientSound({ texture, music, foley: performing ? foley : null, volumes, ducked: voiceReading });

  // The paragraph the reader reaches plays the sound it names (a knock, a bell), once, and
  // the rain follows how hard the last few paragraphs say it is raining.
  const placeChapter = chapters.find((c) => c.index === current.chapter);
  const placeText = placeChapter?.blocks[current.block]?.text ?? "";
  const recentRain = useMemo(
    () => (placeChapter?.blocks.slice(Math.max(0, current.block - 4), current.block + 1) ?? []).map((b) => b.text),
    [placeChapter, current.block],
  );
  const lastSpot = useRef({ key: "", at: 0 });
  useEffect(() => {
    if (!sound.on || !placeText) return;
    const key = `${current.chapter}:${current.block}`;
    if (key === lastSpot.current.key) return;
    lastSpot.current.key = key;
    const hit = pickSpot(placeText);
    if (!hit || Date.now() - lastSpot.current.at < SPOT_GAP_MS) return;
    lastSpot.current.at = Date.now();
    playSpot(SPOT_FILES[hit.spot]);
  }, [sound.on, placeText, current.chapter, current.block]);
  useEffect(() => {
    setWeatherLevel(texture === "rain" || texture === "storm" ? rainStrength(recentRain) : 1);
  }, [texture, recentRain]);
  // A natural voice already on this device loads in the background, so it is ready to read.
  useEffect(() => {
    const natural = naturalVoiceFor(narrator);
    if (natural && naturalDownloaded(natural.id)) void prepareNaturalVoice(natural);
  }, [narrator]);
  // Once, as the book opens: the first sentences at the reader's place are made, so the
  // narrator starts at once when Listen (or Candy's narration) begins, and catches up after.
  const warmedPlace = useRef("");
  useEffect(() => {
    const natural = naturalVoiceFor(narrator);
    // Studio narration is fetched as the book opens: the first sentences at the reader's place.
    const studio = studioBookOf(narrator) !== null;
    // Studio clips are only fetched, so they follow the reader's place as it moves; a voice
    // made on the phone prepares only where the book opened.
    const at = studio ? (chapters.length > 0 ? current : null) : target;
    if ((!studio && (!natural || !naturalDownloaded(natural.id))) || !at) return;
    if (performing && !settings.candyNarration) return;
    const key = `${bookId}:${at.chapter}:${at.block}`;
    if (warmedPlace.current === key) return;
    const start = firstSentenceFrom(chapters, at);
    if (!start) return;
    warmedPlace.current = key;
    const texts: string[] = [];
    for (let p: SentencePosition | null = start; p && texts.length < (studio ? 6 : 2); p = nextSentence(chapters, p))
      texts.push(sentenceAt(chapters, p));
    if (studio) return prepareAhead(narrator, texts, settings.narrationRate, "opening");
    if (!natural) return;
    void prepareNaturalVoice(natural).then(
      (ok) => ok && prepareAhead(narrator, texts, settings.narrationRate, "opening"),
    );
  }, [narrator, target, current, chapters, bookId, performing, settings.candyNarration, settings.narrationRate]);
  // A voice reading aloud pauses with the page (another app, a locked screen) and resumes after.
  useEffect(() => {
    const onVisibility = () => {
      if (typeof speechSynthesis === "undefined") return;
      if (document.visibilityState === "hidden") speechSynthesis.pause();
      else speechSynthesis.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  // The opening sting: as the curtains part, or when sound is turned on while they part.
  // The opening sting plays as the curtains part, on its own player, whether scene sound is
  // on or not; only its own switch in Reading settings turns it off. The scene waits for it.
  const stingOn = settings.openingSting;
  useEffect(() => {
    if (performing && stingOn) preloadOpeningSting();
  }, [performing, stingOn]);
  const onCurtainsOpen = useCallback(() => {
    if (!stingOn) return;
    void playOpeningSting().then((played) => played && holdSceneSound(STING_SECONDS));
  }, [stingOn]);
  const toggleSound = () => sound.toggle();

  // Full screen by default: browsers allow it only from a tap, so the first tap in the
  // reader enters it (once per visit; leaving it is respected until the next book).
  const fullscreen = useFullscreen();
  const triedFullScreen = useRef(false);
  const enterFullScreen = () => {
    if (triedFullScreen.current || !settings.fullScreen || !fullscreen.supported || fullscreen.active) return;
    triedFullScreen.current = true;
    fullscreen.toggle();
  };

  // In scroll and page modes, a double tap makes the text larger, step by step, and after
  // the largest size it starts again from the smallest.
  const lastTap = useRef<{ at: number; x: number; y: number } | null>(null);
  const [sizeNotice, setSizeNotice] = useState<{ size: number; key: number } | null>(null);
  const onTextTap = (e: React.MouseEvent) => {
    if (performing || (e.target as HTMLElement).closest("a, button, select, input, dialog")) return;
    const last = lastTap.current;
    const now = e.timeStamp;
    if (last && now - last.at < DOUBLE_TAP_MS && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40) {
      lastTap.current = null;
      const { min, max } = LIMITS.fontSize;
      const size = settings.fontSize + TEXT_STEP > max ? min : settings.fontSize + TEXT_STEP;
      updateSettings({ fontSize: size });
      setSizeNotice((n) => ({ size, key: (n?.key ?? 0) + 1 }));
      return;
    }
    lastTap.current = { at: now, x: e.clientX, y: e.clientY };
  };
  useEffect(() => {
    if (!sizeNotice) return;
    const timer = setTimeout(() => setSizeNotice(null), 1400);
    return () => clearTimeout(timer);
  }, [sizeNotice]);

  // Switching modes opens the new mode at the current place. Perform moves the place by
  // itself, so follow-along stops there.
  if (shownLayout !== settings.layout) {
    setShownLayout(settings.layout);
    if (chapters.length > 0) setTarget({ ...current, key: (target?.key ?? 0) + 1 });
    if (settings.layout === "perform" && follow.active) follow.stop();
  }

  // Open the book where the reader left off.
  useEffect(() => {
    const saved = loadProgress(bookId);
    const open = (position: BlockPosition) => setTarget((t) => ({ ...position, key: (t?.key ?? 0) + 1 }));
    if (!saved) {
      void openAtStart();
      return;
    }
    void openAt(saved.chapter).then((ok) => {
      if (ok) open({ chapter: saved.chapter, block: saved.block });
      else void openAtStart();
    });
  }, [bookId, openAt, openAtStart]);

  const { interrupt } = follow;
  const followActive = follow.active;
  const onManualMove = useCallback(() => {
    if (followActive) interrupt();
  }, [followActive, interrupt]);

  // A place chosen from Contents or search: the page goes there, and so does the voice or
  // the follow-along highlight, once the chapter is loaded.
  const jump = useRef<BlockPosition | null>(null);
  const [jumps, setJumps] = useState(0);
  const openPlace = useCallback(
    (place: BlockPosition) => {
      void openAt(place.chapter).then((ok) => {
        if (!ok) return;
        setTarget((t) => ({ ...place, key: (t?.key ?? 0) + 1 }));
        jump.current = place;
        setJumps((n) => n + 1);
      });
    },
    [openAt],
  );
  const { jumpTo } = follow;
  useEffect(() => {
    if (!jump.current) return;
    if (!followActive || jumpTo(jump.current)) jump.current = null;
  }, [jumps, chapters, followActive, jumpTo]);

  const marked = bookmarks.some((b) => b.chapter === current.chapter && b.block === current.block);
  const toggleBookmark = () => {
    if (marked) return removeBookmark(current);
    const block = chapters.find((c) => c.index === current.chapter)?.blocks[current.block];
    addBookmark(current, block && block.kind !== "break" ? excerptOf(block.text) : "");
  };

  const readingStyle = {
    "--reading-size": `${settings.fontSize}px`,
    "--reading-leading": settings.lineHeight,
    "--reading-gap": `${settings.paragraphSpacing}em`,
    "--reading-font": settings.font === "sans" ? "var(--font-ui)" : "var(--font-reading)",
  } as React.CSSProperties;
  const paged = settings.layout === "page";
  const viewProps = {
    ref: view,
    chapters,
    target,
    highlight: follow.position,
    finished,
    title,
    author,
    onPosition,
    onManualMove,
  };

  return (
    <TranslationContext.Provider value={translation}>
      <div
        className={`${styles.reader} ${styles[settings.width]} ${paged || performing ? styles.fixed : ""}`}
        // Candy is a dark stage whatever the reading theme, so its toolbar stays dark too.
        data-docked={dock ? "" : undefined}
        data-reader-theme={performing && settings.theme !== "contrast" ? "dark" : settings.theme}
        data-following={follow.active || undefined}
        style={readingStyle}
        onClick={(e) => {
          onPageTap(e);
          onTextTap(e);
        }}
        onPointerDown={enterFullScreen}
      >
        <ReaderToolbar
          title={title}
          chapterTitle={contents.find((c) => c.index === current.chapter)?.title}
          hidden={hidden}
          marked={marked}
          ready={chapters.length > 0}
          following={follow.active}
          canFollow={!performing}
          canListen={canListen}
          // With the reader's audiobook as narrator, Listen plays it in the player under the page.
          canTranslate={canTranslate}
          translating={translating}
          onTranslate={toggleTranslation}
          listening={follow.active && follow.narrating}
          onListen={listen}
          onContents={() => setPanel("contents")}
          onSearch={() => setPanel("search")}
          onBookmark={toggleBookmark}
          onFollow={follow.active ? follow.stop : follow.start}
          onSettings={() => setPanel("settings")}
          layout={settings.layout}
          onLayout={(layout) => updateSettings({ layout })}
        />

        {chapters.length === 0 ? (
          <div className={styles.status} role="status">
            {state === "error"
              ? typeof navigator !== "undefined" && !navigator.onLine
                ? "You are offline, and this book is not downloaded. Downloaded books are in your Library."
                : "This book is unavailable right now. Please try again shortly."
              : `Opening ${title}…`}
          </div>
        ) : performing ? (
          <PerformView
            {...viewProps}
            onChrome={setVisible}
            storyStart={storyStart}
            openChapter={openAt}
            appendNext={appendNext}
            onFoley={setFoley}
            onCurtainsOpen={onCurtainsOpen}
            sound={{ on: sound.on, toggle: toggleSound }}
            kids={kids}
            character={character}
          />
        ) : paged ? (
          <PageView
            {...viewProps}
            chapterCount={contents.length}
            openChapter={openAt}
            layoutKey={`${translating ? translateTo : "-"}|${settings.fontSize}|${settings.font}|${settings.lineHeight}|${settings.paragraphSpacing}|${settings.width}`}
          />
        ) : (
          <ScrollView {...viewProps} loadingMore={state === "loading"} appendNext={appendNext} />
        )}

        {follow.active ? (
          <FollowAlongBar
            playing={follow.playing}
            pace={follow.pace}
            onPlay={follow.play}
            onPause={follow.pause}
            onPace={follow.setPace}
            onStop={follow.stop}
            narrating={follow.narrating}
            onNarrate={canListen ? follow.setNarrating : undefined}
            notice={follow.voiceBlocked ? "Tap play to start the voice." : null}
          />
        ) : null}
        <MilestoneChip milestone={milestone} />
        {translating && !performing ? (
          <button
            type="button"
            className={styles.originalChip}
            onClick={(e) => {
              e.stopPropagation();
              setTranslating(false);
            }}
          >
            {offered.find((l) => l.code === translateTo)?.name ?? translateTo} · Show original
          </button>
        ) : null}
        {sizeNotice ? (
          <div key={sizeNotice.key} className={styles.sizeNotice} role="status">
            Text size {sizeNotice.size}
          </div>
        ) : null}
        {panel === "settings" ? (
          <ReaderSettingsPanel
            onClose={() => closePanel("settings")}
            hasAudiobook={Boolean(bookAudio.audio)}
            translation={{ on: translating, target: translateTo, choose: chooseTranslation }}
            sound={{ on: sound.on, toggle: toggleSound }}
          />
        ) : null}
        {download?.open ? (
          <TranslationDownloadSheet
            language={offered.find((l) => l.code === download.target)?.name ?? download.target}
            megabytes={download.megabytes}
            state={download.state}
            onDownload={startDownload}
            onClose={() => setDownload((d) => (d ? { ...d, open: false } : d))}
          />
        ) : null}
        {panel === "contents" ? (
          <ContentsPanel
            tools={[
              {
                label: "Search",
                icon: <Search aria-hidden="true" size={20} />,
                pressed: false,
                onClick: () => setPanel("search"),
              },
              {
                label: marked ? "Bookmarked" : "Bookmark",
                icon: marked ? (
                  <BookmarkCheck aria-hidden="true" size={20} />
                ) : (
                  <Bookmark aria-hidden="true" size={20} />
                ),
                pressed: marked,
                onClick: toggleBookmark,
              },
              ...(!performing && canListen
                ? [
                    {
                      label: "Listen",
                      icon: <Headphones aria-hidden="true" size={20} />,
                      pressed: (follow.active && follow.narrating) || dock === "audiobook",
                      onClick: listen,
                    },
                  ]
                : []),
              ...(!performing
                ? [
                    {
                      label: "Follow along",
                      icon: <Highlighter aria-hidden="true" size={20} />,
                      pressed: follow.active,
                      onClick: follow.active ? follow.stop : follow.start,
                    },
                  ]
                : []),
              ...(canTranslate
                ? [
                    {
                      label: "Translate",
                      icon: <Languages aria-hidden="true" size={20} />,
                      pressed: translating,
                      onClick: toggleTranslation,
                    },
                  ]
                : []),
            ]}
            book={{ id: bookId, title, author }}
            contents={contents}
            bookmarks={bookmarks}
            currentChapter={current.chapter}
            onOpen={openPlace}
            onRemoveBookmark={removeBookmark}
            onClose={() => closePanel("contents")}
            audio={<BookAudioSection state={bookAudio} onOpen={setDock} />}
          />
        ) : null}
        {panel === "search" ? (
          <SearchPanel
            bookId={bookId}
            chapters={chapters}
            contents={contents}
            onOpen={openPlace}
            onClose={() => closePanel("search")}
          />
        ) : null}
        {dock ? <MediaDock kind={dock} bookId={bookId} state={bookAudio} onClose={() => setDock(null)} /> : null}
      </div>
    </TranslationContext.Provider>
  );
}

"use client";

import { ReaderSheet } from "@/components/reader/ReaderSheet";
import styles from "./TranslationDownloadSheet.module.css";

export type DownloadState =
  { kind: "ask" } | { kind: "loading"; share: number } | { kind: "failed" } | { kind: "unavailable" };

/**
 * Asks before downloading a translation model to the device (phones have no built-in
 * translator) and shows the download. The size is stated up front, and the model is kept for
 * offline use. The download itself belongs to the reader, so closing this sheet does not stop
 * it, and translation turns on when it finishes.
 */
export function TranslationDownloadSheet({
  language,
  megabytes,
  state,
  onDownload,
  onClose,
}: {
  language: string;
  megabytes: number;
  state: DownloadState;
  onDownload: () => void;
  onClose: () => void;
}) {
  const download = onDownload;

  return (
    <ReaderSheet id="translation-download" title={`Translate into ${language}`} closeLabel="Close" onClose={onClose}>
      {state.kind === "ask" ? (
        <>
          <p className={styles.text}>
            Translation runs on this device. {language} needs a one-time download of about {megabytes} MB, which stays
            on this device and also works offline. Wi-Fi is recommended.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={download}>
              Download {megabytes} MB
            </button>
            <button type="button" className={styles.secondary} onClick={onClose}>
              Not now
            </button>
          </div>
        </>
      ) : null}
      {state.kind === "loading" ? (
        <div className={styles.progress} role="status">
          <p className={styles.text}>
            Downloading {language}… {Math.round(state.share * 100)}%
          </p>
          <progress className={styles.bar} max={1} value={state.share} aria-label={`${language} download`} />
          <p className={styles.note}>You can keep reading. Translations appear when the download finishes.</p>
        </div>
      ) : null}
      {state.kind === "unavailable" ? (
        <>
          <p className={styles.text}>
            {language} is not available for translation in this browser. Choose another language in Reading settings.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={onClose}>
              Close
            </button>
          </div>
        </>
      ) : null}
      {state.kind === "failed" ? (
        <>
          <p className={styles.text} role="alert">
            {language} could not be downloaded. Check your connection and try again.
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={download}>
              Try again
            </button>
            <button type="button" className={styles.secondary} onClick={onClose}>
              Close
            </button>
          </div>
        </>
      ) : null}
    </ReaderSheet>
  );
}

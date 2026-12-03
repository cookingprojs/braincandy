"use client";

import { HeadingDecor } from "@/components/brand/HeadingDecor";
import { X } from "@/components/brand/icons";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ReaderSheet.module.css";

/**
 * A panel over the page: a bottom sheet on phones, a dropdown card on wide screens.
 * Closes with its close button, the Escape key, or a tap outside.
 */
export function ReaderSheet({
  id,
  title,
  closeLabel,
  onClose,
  children,
}: {
  id: string;
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby={`${id}-title`}
      onClose={onClose}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === dialog.current) dialog.current?.close();
      }}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id={`${id}-title`} className={styles.title}>
            {title}
            <HeadingDecor text={title} />
          </h2>
          <button
            type="button"
            className={styles.close}
            onClick={() => dialog.current?.close()}
            aria-label={closeLabel}
          >
            <X aria-hidden="true" size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

/** Closes the sheet that contains the element, for actions that finish with closing it. */
export function closeSheet(from: HTMLElement): void {
  from.closest("dialog")?.close();
}

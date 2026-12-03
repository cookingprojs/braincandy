"use client";

import { useRef, useState } from "react";
import { IMPORT_KINDS, importFile, ImportError } from "@/lib/library/import";
import { addOwnBook, type OwnBook } from "@/lib/library/own-books";

export type ImportStatus = { kind: "busy" | "error" | "done"; text: string } | null;

/**
 * Adding a book the reader owns from a file: a hidden file input, the import on the device,
 * and a status line. Used by the Library shelf and the "Add your own book" buttons.
 */
export function useImportOwnBook(onAdded?: (book: OwnBook) => void) {
  const input = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<ImportStatus>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus({ kind: "busy", text: `Adding ${file.name}…` });
    try {
      const book = await addOwnBook(await importFile(file));
      setStatus({ kind: "done", text: `Added ${book.title}.` });
      onAdded?.(book);
    } catch (e) {
      setStatus({
        kind: "error",
        text: e instanceof ImportError ? e.message : `This file could not be added. Try a ${IMPORT_KINDS} file.`,
      });
    } finally {
      if (input.current) input.current.value = "";
    }
  };

  const inputProps = {
    ref: input,
    type: "file" as const,
    // No filter: phones grey out files they cannot match to a type. Unreadable files get a clear message.
    className: "visually-hidden",
    "aria-label": "Choose a book file",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void onFile(e.target.files?.[0]),
  };

  return { status, pick: () => input.current?.click(), inputProps };
}

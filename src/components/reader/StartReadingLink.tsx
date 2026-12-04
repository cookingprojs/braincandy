"use client";

import Link from "next/link";
import { naturalDownloaded, naturalVoiceFor, prepareNaturalVoice } from "@/lib/audio/natural";
import { currentSettings } from "@/lib/reading/settings";

/**
 * "Start reading": opens the book, and the moment the reader reaches for it (pointer or
 * focus), a natural voice already on this device starts loading, so it is ready to read by
 * the time the page is open. Nothing is downloaded.
 */
export function StartReadingLink({
  bookId,
  className,
  children,
}: {
  bookId: string;
  className?: string;
  children: React.ReactNode;
}) {
  const warm = () => {
    const natural = naturalVoiceFor(currentSettings().narrationVoice);
    if (natural && naturalDownloaded(natural.id)) void prepareNaturalVoice(natural);
  };
  return (
    <Link
      className={className}
      href={`/read/${encodeURIComponent(bookId)}`}
      onPointerDown={warm}
      onPointerEnter={warm}
      onFocus={warm}
    >
      {children}
    </Link>
  );
}

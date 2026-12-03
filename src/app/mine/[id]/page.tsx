import type { Metadata } from "next";
import { OwnBookReader } from "@/components/library/OwnBookReader";

export const metadata: Metadata = { title: "Your book · BrainCandy" };

/** Reads a book the reader added from their own device. Its text never leaves that device. */
export default async function OwnBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OwnBookReader id={decodeURIComponent(id)} />;
}

import { NextResponse } from "next/server";
import { makeVoice, storedVoice, TRAILER_SPEAKER } from "@/lib/ai/media";
import { getCatalogBook } from "@/lib/catalog/store";
import { coverTitle } from "@/lib/covers/title";
import { TRAILER_VERSION } from "@/lib/trailers/build";
import { getTrailer } from "@/lib/trailers/store";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * One line of a trailer's voice-over, spoken by Cloudflare Workers AI: the trailer's own
 * lines (the book's sentences) in order, then the title and author. The text comes from the
 * stored trailer, never from the request, so the budget can only be spent on real trailers.
 * Made once and kept for every reader after; when the day's budget is used up the answer is
 * "not found" and the player uses the voice on the device instead.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; line: string }> },
): Promise<Response> {
  if (!allowRequest("voice", visitorKey(request.headers))) return new Response(null, { status: 429 });
  const { id: rawId, line } = await params;
  const id = decodeURIComponent(rawId);
  const index = Number(line);
  if (!Number.isInteger(index) || index < 0 || index > 12) return new Response(null, { status: 404 });
  const key = `${id}:${TRAILER_VERSION}:${index}:${TRAILER_SPEAKER}`;
  let audio = await storedVoice(key);
  if (!audio) {
    const [trailer, book] = await Promise.all([getTrailer(id), getCatalogBook(id)]);
    const lines =
      trailer && book ? [...trailer.beats.map((b) => b.text), `${coverTitle(book.title)}. By ${book.author}.`] : [];
    const text = lines[index];
    if (text) audio = await makeVoice(key, text.replace(/_/g, ""));
  }
  if (!audio)
    return NextResponse.json(
      { error: "No voice for this line yet." },
      { status: 404, headers: { "Cache-Control": "public, max-age=0, s-maxage=120" } },
    );
  return new Response(Buffer.from(audio), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}

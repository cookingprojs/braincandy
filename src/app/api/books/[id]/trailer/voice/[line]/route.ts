import { NextResponse } from "next/server";
import { storedVoice, TRAILER_SPEAKER } from "@/lib/ai/media";
import { TRAILER_VERSION } from "@/lib/trailers/build";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * One recorded line of a trailer's voice-over (Cloudflare Workers AI): the trailer's own
 * lines in order, then the title and author. Lines are recorded a whole trailer at a time
 * (`voiceTrailer`), so a trailer never mixes voices; this only serves what was recorded.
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
  const audio = await storedVoice(`${id}:${TRAILER_VERSION}:${index}:${TRAILER_SPEAKER}`);
  if (!audio)
    return NextResponse.json(
      { error: "No voice for this line." },
      { status: 404, headers: { "Cache-Control": "public, max-age=0, s-maxage=120" } },
    );
  return new Response(Buffer.from(audio), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}

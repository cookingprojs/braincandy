import { NextResponse } from "next/server";
import { storedNarration } from "@/lib/ai/narration";
import { NARRATION_KEY_PATTERN, STUDIO_VOICE } from "@/lib/audio/narration-key";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * One sentence of a book's studio narration, recorded ahead of time (see `lib/ai/narration.ts`).
 * Each clip never changes, so browsers and the CDN keep it for a year: a sentence heard again,
 * or by the next reader, costs no function call. Read by primary key.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; key: string }> },
): Promise<Response> {
  if (!allowRequest("narration", visitorKey(request.headers))) return new Response(null, { status: 429 });
  const { id: rawId, key } = await params;
  const id = decodeURIComponent(rawId);
  if (!NARRATION_KEY_PATTERN.test(key) || id.length > 200) return new Response(null, { status: 404 });
  const audio = await storedNarration(id, STUDIO_VOICE, key).catch(() => null);
  if (!audio)
    return NextResponse.json(
      { error: "No narration for this sentence." },
      { status: 404, headers: { "Cache-Control": "public, max-age=0, s-maxage=300" } },
    );
  return new Response(Buffer.from(audio), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}

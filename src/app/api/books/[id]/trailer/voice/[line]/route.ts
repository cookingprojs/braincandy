import { NextResponse } from "next/server";
import { recordedSpeaker } from "@/lib/ai/index";
import { storedVoice, voiceKey } from "@/lib/ai/media";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * One recorded line of a trailer's voice-over: the trailer's own lines in order, then the
 * title and author. Lines are recorded a whole trailer at a time, in one voice (Workers AI's
 * narrator, or the app's natural voice recorded ahead of time), and only that voice is served.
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
  const speaker = await recordedSpeaker(id);
  const audio = speaker ? await storedVoice(voiceKey(id, index, speaker)) : null;
  if (!audio)
    return NextResponse.json(
      { error: "No voice for this line." },
      { status: 404, headers: { "Cache-Control": "public, max-age=0, s-maxage=120" } },
    );
  return new Response(Buffer.from(audio), {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}

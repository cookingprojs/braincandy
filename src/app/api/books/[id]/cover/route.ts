import { after, NextResponse } from "next/server";
import { makeCover, storedCover } from "@/lib/ai/media";
import { getCatalogBook } from "@/lib/catalog/store";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * A book's AI cover painting. Once made it never changes, so it is cached for a year. Until
 * it exists the answer is "not found" (kept at the edge for 2 minutes, so a busy shelf does
 * not keep the server busy), and the painting is made in the background within the day's
 * budget. The cover
 * design shows meanwhile, so no reader waits.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  if (!allowRequest("covers", visitorKey(request.headers))) return new Response(null, { status: 429 });
  const id = decodeURIComponent((await params).id);
  const image = await storedCover(id);
  if (image)
    return new Response(Buffer.from(image), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
    });
  after(async () => {
    const book = await getCatalogBook(id);
    if (book && book.status === "ready") await makeCover(book);
  });
  return NextResponse.json(
    { error: "No painting yet." },
    { status: 404, headers: { "Cache-Control": "public, max-age=0, s-maxage=120" } },
  );
}

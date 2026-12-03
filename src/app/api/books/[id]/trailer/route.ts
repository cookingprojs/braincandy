import { NextResponse } from "next/server";
import { getCatalogBook } from "@/lib/catalog/store";
import { popularLabel, readersSay } from "@/lib/trailers/buzz";
import { getTrailer } from "@/lib/trailers/store";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * Trailer data for one book, plus what readers say about it. The trailer is built once and
 * stored; the reader comment and Popular mark are read each time (two indexed reads) and the
 * response is cached at the edge for an hour, so new comments show up the same day.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
  if (!allowRequest("trailers", visitorKey(request.headers))) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment and try again." }, { status: 429 });
  }
  const id = decodeURIComponent((await params).id);
  const trailer = await getTrailer(id);
  if (!trailer) return NextResponse.json({ error: "This trailer is unavailable right now." }, { status: 404 });
  const [book, comment] = await Promise.all([getCatalogBook(id), readersSay(id).catch(() => null)]);
  const buzz = { readersSay: comment, popular: book ? popularLabel(book.source, book.popularity) : null };
  return NextResponse.json(
    { ...trailer, buzz },
    { headers: { "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}

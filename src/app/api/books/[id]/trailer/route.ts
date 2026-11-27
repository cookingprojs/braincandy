import { NextResponse } from "next/server";
import { getTrailer } from "@/lib/trailers/store";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/** Trailer data for one book. Built once and stored; cached by browsers and the edge. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
  if (!allowRequest("trailers", visitorKey(request.headers))) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment and try again." }, { status: 429 });
  }
  const { id } = await params;
  const trailer = await getTrailer(decodeURIComponent(id));
  if (!trailer) return NextResponse.json({ error: "This trailer is unavailable right now." }, { status: 404 });
  return NextResponse.json(trailer, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
  });
}

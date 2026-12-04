import { toFeedBook } from "@/lib/recommend/feed-book";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";
import { after, NextResponse, type NextRequest } from "next/server";
import { lookUpInLibraries, needsLookup, searchBooks } from "@/lib/catalog/search";

export async function GET(request: NextRequest): Promise<NextResponse> {
  if (!allowRequest("search", visitorKey(request.headers))) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment and try again." }, { status: 429 });
  }
  const query = request.nextUrl.searchParams.get("q") ?? "";
  // Books already checked answer at once; the libraries are searched after the answer, and
  // the page asks again a few times for what that finds.
  const result = await searchBooks(query);
  const lookup = needsLookup(query);
  if (lookup) after(() => lookUpInLibraries(query).catch(() => undefined));
  return NextResponse.json({ books: result.books.map(toFeedBook), pending: lookup ? 1 : 0 });
}

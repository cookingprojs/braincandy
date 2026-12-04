import { toFeedBook } from "@/lib/recommend/feed-book";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";
import { after, NextResponse, type NextRequest } from "next/server";
import { topUpPool } from "@/lib/catalog/service";
import { feedPage } from "@/lib/recommend/feed";
import { currentTheme } from "@/lib/themes/current";
import { paintSoon } from "@/lib/ai/media";

/** Books kept verified beyond what a reader has seen, so scrolling never waits on a check. */
const AHEAD = 20;
const MAX_LIMIT = 24;

export async function GET(request: NextRequest): Promise<NextResponse> {
  if (!allowRequest("feed", visitorKey(request.headers))) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment and try again." }, { status: 429 });
  }
  const params = request.nextUrl.searchParams;
  const offset = Math.max(0, Number(params.get("offset")) || 0);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(params.get("limit")) || 8));
  // What the reader said they like (kept on their device), at most 200 characters.
  const like = (params.get("like") ?? "").slice(0, 200);
  const theme = await currentTheme();

  const page = await feedPage(theme.id, offset, limit, like);
  if (page.poolSize < offset + limit + AHEAD) {
    after(() => topUpPool(theme.id, theme.recommendationTags, offset + limit + AHEAD).catch(() => undefined));
  }

  // Books shown without a painting get one in the background, within the day's budgets.
  after(() => paintSoon(page.books).catch(() => undefined));

  return NextResponse.json({
    books: page.books.map(toFeedBook),
    nextOffset: page.nextOffset,
    // Tell the client to ask again shortly when the pool is still being filled.
    filling: page.nextOffset === null && page.poolSize < offset + limit + AHEAD,
  });
}

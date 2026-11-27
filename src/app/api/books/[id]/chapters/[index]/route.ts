import { NextResponse } from "next/server";
import { getChapters } from "@/lib/catalog/service";
import { firstStoryChapter } from "@/lib/content/front-matter";

/**
 * Returns one chapter of a book plus the table of contents. The book's text is fetched
 * live on first use. Public-domain text does not change, so responses are cached.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; index: string }> },
): Promise<NextResponse> {
  const { id, index } = await params;
  const chapterIndex = Number(index);
  if (!Number.isInteger(chapterIndex) || chapterIndex < 0) {
    return NextResponse.json({ error: "Chapter must be a whole number." }, { status: 400 });
  }

  const chapters = await getChapters(decodeURIComponent(id));
  if (!chapters) return NextResponse.json({ error: "This book is not available right now." }, { status: 404 });
  const chapter = chapters[chapterIndex];
  if (!chapter) return NextResponse.json({ error: "That chapter does not exist." }, { status: 404 });

  return NextResponse.json(
    {
      chapter,
      contents: chapters.map((c) => ({ index: c.index, title: c.title })),
      startIndex: firstStoryChapter(chapters),
    },
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}

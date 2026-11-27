import { after, NextResponse, type NextRequest } from "next/server";
import { checkPending, searchBooks } from "@/lib/catalog/search";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const result = await searchBooks(query);
  if (result.pending.length > 0) after(() => checkPending(result.pending).catch(() => undefined));
  return NextResponse.json({
    books: result.books.map(({ id, title, author, description, source, chapterCount }) => ({
      id,
      title,
      author,
      description,
      source,
      chapterCount,
    })),
    pending: result.pending.length,
  });
}

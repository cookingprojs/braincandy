import { NextResponse } from "next/server";
import { getCatalogBook } from "@/lib/catalog/store";
import { addComment, listComments } from "@/lib/community/comments";
import { guard, readJson } from "@/lib/community/guard";
import { validateComment } from "@/lib/community/validate";
import { ensureVisitor, readVisitor } from "@/lib/community/visitor";

type Params = { params: Promise<{ id: string }> };

/** The comment threads for a book. */
export async function GET(request: Request, { params }: Params): Promise<NextResponse> {
  const stop = await guard(request, "social");
  if (stop) return stop;
  const bookId = decodeURIComponent((await params).id);
  return NextResponse.json({ comments: await listComments(bookId, await readVisitor()) });
}

/** Posts a comment or a reply. Body: { text, name, spoiler, parentId? }. */
export async function POST(request: Request, { params }: Params): Promise<NextResponse> {
  const stop = await guard(request, "comment", "comments");
  if (stop) return stop;
  const bookId = decodeURIComponent((await params).id);
  const input = validateComment(await readJson(request));
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: 400 });
  const book = await getCatalogBook(bookId);
  if (!book || book.status !== "ready") return NextResponse.json({ error: "Book not found." }, { status: 404 });
  const result = await addComment(bookId, await ensureVisitor(), input.value);
  return result.ok
    ? NextResponse.json({ comment: result.comment }, { status: 201 })
    : NextResponse.json({ error: result.error }, { status: 400 });
}

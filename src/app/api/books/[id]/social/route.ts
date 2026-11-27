import { NextResponse } from "next/server";
import { getCatalogBook } from "@/lib/catalog/store";
import { guard, readJson } from "@/lib/community/guard";
import { bookSocial, setBookLike } from "@/lib/community/likes";
import { ensureVisitor, readVisitor } from "@/lib/community/visitor";

type Params = { params: Promise<{ id: string }> };

/** Like and comment counts for a book, and whether this visitor liked it. */
export async function GET(request: Request, { params }: Params): Promise<NextResponse> {
  const stop = await guard(request, "social");
  if (stop) return stop;
  const social = await bookSocial(decodeURIComponent((await params).id), await readVisitor());
  return social ? NextResponse.json(social) : NextResponse.json({ error: "Book not found." }, { status: 404 });
}

/** Likes or unlikes a book. Body: { "liked": true | false }. */
export async function POST(request: Request, { params }: Params): Promise<NextResponse> {
  const stop = await guard(request, "like", "likes");
  if (stop) return stop;
  const bookId = decodeURIComponent((await params).id);
  const body = (await readJson(request)) as { liked?: unknown } | null;
  if (typeof body?.liked !== "boolean") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const book = await getCatalogBook(bookId);
  if (!book || book.status !== "ready") return NextResponse.json({ error: "Book not found." }, { status: 404 });
  return NextResponse.json(await setBookLike(bookId, await ensureVisitor(), body.liked));
}

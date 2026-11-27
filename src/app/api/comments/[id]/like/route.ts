import { NextResponse } from "next/server";
import { setCommentLike } from "@/lib/community/comments";
import { guard, readJson } from "@/lib/community/guard";
import { ensureVisitor } from "@/lib/community/visitor";

/** Likes or unlikes a comment. Body: { "liked": true | false }. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
  const stop = await guard(request, "like", "likes");
  if (stop) return stop;
  const body = (await readJson(request)) as { liked?: unknown } | null;
  if (typeof body?.liked !== "boolean") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const likes = await setCommentLike((await params).id, await ensureVisitor(), body.liked);
  return likes === null
    ? NextResponse.json({ error: "That comment is no longer available." }, { status: 404 })
    : NextResponse.json({ likes, liked: body.liked });
}

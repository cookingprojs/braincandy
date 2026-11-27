import { NextResponse } from "next/server";
import { reportComment } from "@/lib/community/comments";
import { guard, readJson } from "@/lib/community/guard";
import { validateReason } from "@/lib/community/validate";
import { ensureVisitor } from "@/lib/community/visitor";

/** Reports a comment. Body: { "reason": "spoiler" | "offensive" | "spam" | "other" }. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }): Promise<NextResponse> {
  const stop = await guard(request, "report", "reports");
  if (stop) return stop;
  const reason = validateReason(await readJson(request));
  if (!reason) return NextResponse.json({ error: "Please choose a reason." }, { status: 400 });
  await reportComment((await params).id, await ensureVisitor(), reason);
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { guard, readJson } from "@/lib/community/guard";
import { db } from "@/lib/db/client";

/**
 * Device diagnostics, sent only when a reader opens a page with `?diagnose=1`: what the voice
 * and the translator report on their device (counts, states, error names). No personal data
 * and no text of the book. Capped by a daily budget and a rate limit, and readable only with
 * the DIAGNOSTICS_TOKEN.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const stop = await guard(request, "diagnostics", "diagnostics");
  if (stop) return stop;
  const body = (await readJson(request)) as { session?: unknown; event?: unknown; detail?: unknown } | null;
  const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  const session = clip(body?.session, 40);
  const event = clip(body?.event, 60);
  if (!session || !event) return NextResponse.json({ error: "Missing event." }, { status: 400 });
  const client = await db();
  await client.execute({
    sql: `INSERT INTO diagnostics (at, session, event, detail) VALUES (?, ?, ?, ?)`,
    args: [Date.now(), session, event, clip(JSON.stringify(body?.detail ?? null), 600)],
  });
  return NextResponse.json({ ok: true });
}

export async function GET(request: Request): Promise<NextResponse> {
  const token = process.env.DIAGNOSTICS_TOKEN;
  if (!token || request.headers.get("authorization") !== `Bearer ${token}`) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const client = await db();
  const rows = (await client.execute(`SELECT at, session, event, detail FROM diagnostics ORDER BY id DESC LIMIT 300`))
    .rows;
  return NextResponse.json(rows);
}

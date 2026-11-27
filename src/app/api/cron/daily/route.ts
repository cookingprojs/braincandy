import { NextResponse, type NextRequest } from "next/server";
import { topUpPool } from "@/lib/catalog/service";
import { refreshGutenbergIndex } from "@/lib/sources/gutenberg/adapter";
import { indexIsStale } from "@/lib/sources/gutenberg/index-store";
import { ALL_THEMES } from "@/lib/themes/themes";

/**
 * Daily background job, run by Vercel Cron. Refreshes the Gutenberg catalog index when it is
 * a day old and adds newly checked books to every theme's pool, so readers never wait.
 * Daily use also keeps the free database active.
 */
export const maxDuration = 300;

/** Pool size the job grows toward per theme, a little each day. */
const POOL_TARGET = 400;
const CHECKS_PER_THEME = 15;

export async function GET(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report: Record<string, unknown> = {};
  if (await indexIsStale()) report.gutenbergIndex = await refreshGutenbergIndex();
  for (const theme of ALL_THEMES) {
    report[theme.id] = await topUpPool(theme.id, theme.recommendationTags, POOL_TARGET, CHECKS_PER_THEME, {
      allowSlowSetup: true,
    });
  }
  return NextResponse.json({ ok: true, ready: report });
}

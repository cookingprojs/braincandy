import { NextResponse, type NextRequest } from "next/server";
import { topUpPool } from "@/lib/catalog/service";
import { refreshGutenbergIndex } from "@/lib/sources/gutenberg/adapter";
import { indexIsStale } from "@/lib/sources/gutenberg/index-store";
import { ALL_THEMES, availableThemes } from "@/lib/themes/themes";
import { budgetReport } from "@/lib/usage/budget";
import { ensureBooksSearchIndex } from "@/lib/catalog/store";

/**
 * Daily background job, run by Vercel Cron. Adds new Gutenberg books to the stored index once
 * a week and checks more books for every theme's pool, within the daily budgets.
 * Daily use also keeps the free database active.
 */
export const maxDuration = 300;

/** Pool size the job grows toward per theme, a little each day. */
const POOL_TARGET = 400;
const CHECKS_PER_THEME = 15;
/** Holidays out of season fill slowly, so they are stocked when their time comes and the job stays short. */
const CHECKS_OFF_SEASON = 4;

export async function GET(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report: Record<string, unknown> = {};
  await ensureBooksSearchIndex();
  if (await indexIsStale()) report.gutenbergIndex = await refreshGutenbergIndex();
  const inSeason = new Set(availableThemes().map((t) => t.id));
  for (const theme of ALL_THEMES) {
    const checks = inSeason.has(theme.id) ? CHECKS_PER_THEME : CHECKS_OFF_SEASON;
    report[theme.id] = await topUpPool(theme.id, theme.recommendationTags, POOL_TARGET, checks, {
      allowSlowSetup: true,
    });
  }
  return NextResponse.json({ ok: true, ready: report, budgets: await budgetReport() });
}

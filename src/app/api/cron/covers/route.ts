import { NextResponse, type NextRequest } from "next/server";
import { coverQueue, makeCover, voiceTopTrailers } from "@/lib/ai/media";
import { budgetReport } from "@/lib/usage/budget";

/**
 * Daily cover paintings, run by Vercel Cron just after Cloudflare's free allowance resets
 * (00:00 UTC). Paints the books readers see first (the home feed, then kids' books, then the
 * other themes), three at a time, with Workers AI and then Agnes AI, until both budgets
 * (`aiCovers`, `agnesCovers`) or the time run out.
 * Books painted on other days are skipped, so every book is painted once.
 */
export const maxDuration = 300;
/** Stop starting new paintings after this long, so the run ends within its time. */
const RUN_MS = 240_000;
/** Paintings at once: Agnes takes about 15 s each, so three keep the run within its time. */
const AT_ONCE = 3;
/** Trailers voiced per day, from the top of each theme in season. */
const VOICED_TRAILERS = 3;

export async function GET(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const started = Date.now();
  // First the voice-over of the trailers readers meet first (whole trailers only), then covers.
  const voiced = await voiceTopTrailers(VOICED_TRAILERS);
  const queue = await coverQueue();
  let painted = 0;
  let stopped = "done";
  const next = async (): Promise<void> => {
    while (queue.length) {
      if (Date.now() - started > RUN_MS) return void (stopped = "time");
      const book = queue.shift()!;
      const result = await makeCover(book, { batch: true });
      if (result === "made") painted++;
      if (result === "budget") return void (stopped = "budget");
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
  return NextResponse.json({
    ok: true,
    voiced,
    painted,
    waiting: queue.length,
    stopped,
    budgets: await budgetReport(),
  });
}

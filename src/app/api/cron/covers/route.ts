import { NextResponse, type NextRequest } from "next/server";
import { coverQueue, makeCover } from "@/lib/ai/media";
import { budgetReport } from "@/lib/usage/budget";

/**
 * Daily cover paintings, run by Vercel Cron just after Cloudflare's free allowance resets
 * (00:00 UTC). Paints the books readers see first (the home feed, then kids' books, then the
 * other theme), two at a time, until the day's `aiCovers` budget or the time runs out.
 * Books painted on other days are skipped, so every book is painted once.
 */
export const maxDuration = 300;
/** Stop starting new paintings after this long, so the run ends within its time. */
const RUN_MS = 240_000;
const AT_ONCE = 2;

export async function GET(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const started = Date.now();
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
  return NextResponse.json({ ok: true, painted, waiting: queue.length, stopped, budgets: await budgetReport() });
}

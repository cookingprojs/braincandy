import { NextResponse } from "next/server";
import { spendBudget } from "@/lib/usage/budget";
import type { BudgetKey, RateLimitKey } from "@/lib/usage/limits";
import { allowRequest, visitorKey } from "@/lib/usage/rate-limit";

/**
 * Checks shared by every community endpoint: the per-visitor rate limit, then (for writes)
 * the daily budget. Returns a response to send when the request must stop, or null to go on.
 */
export async function guard(request: Request, rate: RateLimitKey, budget?: BudgetKey): Promise<NextResponse | null> {
  if (!allowRequest(rate, visitorKey(request.headers))) {
    return NextResponse.json(
      { error: "You're going a little fast. Please wait a moment and try again." },
      { status: 429 },
    );
  }
  if (budget && !(await spendBudget(budget))) {
    return NextResponse.json({ error: "This is paused for today. Please try again tomorrow." }, { status: 503 });
  }
  return null;
}

/** Reads a JSON body, or null if it is missing or not JSON. Bodies are capped at 4 KB. */
export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (!text || text.length > 4_096) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

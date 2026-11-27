import { db } from "@/lib/db/client";
import { DAILY_BUDGETS, type BudgetKey } from "./limits";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Uses one unit of a daily budget. Returns false when the budget for today is used up, in
 * which case the caller skips the work. Costs one database write.
 */
export async function spendBudget(key: BudgetKey): Promise<boolean> {
  const client = await db();
  const result = await client.execute({
    sql: `INSERT INTO usage_daily (day, key, count) VALUES (?, ?, 1)
          ON CONFLICT(day, key) DO UPDATE SET count = count + 1
          RETURNING count`,
    args: [today(), key],
  });
  return Number(result.rows[0]?.count ?? 0) <= DAILY_BUDGETS[key];
}

/** Today's use of every budget, for the daily job's report. */
export async function budgetReport(): Promise<Record<string, { used: number; limit: number }>> {
  const client = await db();
  const rows = (await client.execute({ sql: `SELECT key, count FROM usage_daily WHERE day = ?`, args: [today()] }))
    .rows;
  const used = new Map(rows.map((r) => [String(r.key), Number(r.count)]));
  return Object.fromEntries(
    Object.entries(DAILY_BUDGETS).map(([key, limit]) => [key, { used: used.get(key) ?? 0, limit }]),
  );
}

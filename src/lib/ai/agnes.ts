/**
 * Agnes AI image generation (`agnes-image-2.1-flash`), the second painter for covers when
 * Cloudflare Workers AI is resting or refusing. Its key lives only in the Vercel environment
 * variable `AGNES_API_KEY`. The account has no payment method, so it cannot bill; every call
 * is covered by the `agnesCovers` daily budget, checked by the caller first.
 */
const ENDPOINT = "https://apihub.agnes-ai.com/v1/images/generations";
const TIMEOUT_MS = 90_000;
/** How long to wait after the free plan's per-minute limit is reached. */
const RATE_REST_MS = 65_000;

let restingUntil = 0;
function nextUtcDay(): number {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}

export function agnesConfigured(): boolean {
  return Boolean(process.env.AGNES_API_KEY) && Date.now() >= restingUntil;
}

/** A painting at a book's shape (2:3), as PNG bytes. */
export async function paintWithAgnes(prompt: string): Promise<Uint8Array> {
  const key = process.env.AGNES_API_KEY;
  if (!key) throw new Error("Agnes AI is not configured.");
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "agnes-image-2.1-flash",
      prompt: prompt.slice(0, 2000),
      size: "1K",
      ratio: "2:3",
      return_base64: true,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // The free plan allows about ten paintings a minute: a 429 rests a minute. A billing refusal
  // (402) rests until tomorrow.
  if (response.status === 429) restingUntil = Date.now() + RATE_REST_MS;
  if (response.status === 402) restingUntil = nextUtcDay();
  if (!response.ok) throw new Error(`Agnes AI answered ${response.status}.`);
  const data = (await response.json()) as { data?: Array<{ b64_json?: string | null }> };
  const b64 = data.data?.[0]?.b64_json;
  if (!b64) throw new Error("Agnes AI returned no image.");
  return Uint8Array.from(Buffer.from(b64, "base64"));
}

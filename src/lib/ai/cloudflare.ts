/**
 * Cloudflare Workers AI, used for cover paintings and trailer voice-over lines. The account
 * id and token live only in Vercel environment variables (`CLOUDFLARE_ACCOUNT_ID`,
 * `CLOUDFLARE_AI_TOKEN`), never in the repository. Every call is covered by a daily budget
 * (`aiCovers`, `aiVoiceLines` in limits.ts) checked by the caller first.
 */
const TIMEOUT_MS = 25_000;

/**
 * When Cloudflare says the day's free allowance is used up, no more calls are made until the
 * next UTC day, when it resets (per server instance; the daily budgets cap the rest).
 */
let restingUntil = 0;
function nextUtcDay(): number {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}

export function aiConfigured(): boolean {
  return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_TOKEN) && Date.now() >= restingUntil;
}

async function run(model: string, input: Record<string, unknown>): Promise<Response> {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_AI_TOKEN;
  if (!account || !token) throw new Error("Workers AI is not configured.");
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 429) restingUntil = nextUtcDay();
  if (!response.ok) throw new Error(`Workers AI answered ${response.status}.`);
  return response;
}

/** A square painting (JPEG bytes) from FLUX.1 schnell (Apache-2.0). */
export async function paint(prompt: string): Promise<Uint8Array> {
  const response = await run("@cf/black-forest-labs/flux-1-schnell", { prompt: prompt.slice(0, 2000), steps: 4 });
  const data = (await response.json()) as { result?: { image?: string } };
  if (!data.result?.image) throw new Error("Workers AI returned no image.");
  return Uint8Array.from(Buffer.from(data.result.image, "base64"));
}

/** Speech (MP3 bytes) from Deepgram Aura 1 on Workers AI. */
export async function speak(text: string, speaker: string): Promise<Uint8Array> {
  const response = await run("@cf/deepgram/aura-1", { text: text.slice(0, 240), speaker });
  const type = response.headers.get("content-type") ?? "";
  if (!type.startsWith("audio/")) throw new Error("Workers AI returned no audio.");
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Polite HTTP client for content sources.
 * - Identifies the app with a descriptive User-Agent, as library APIs ask.
 * - Spaces requests to the same host (one per second by default).
 * - Retries transient failures with backoff and honours Retry-After.
 */
const USER_AGENT = "BrainCandy/0.1 (open-source reading app; https://github.com/cookingprojs/braincandy)";
const MIN_INTERVAL_MS = 1_000;
const DEFAULT_TIMEOUT_MS = 30_000;
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

const nextSlot = new Map<string, number>();

async function waitForHost(host: string): Promise<void> {
  const now = Date.now();
  const slot = Math.max(now, nextSlot.get(host) ?? 0);
  nextSlot.set(host, slot + MIN_INTERVAL_MS);
  if (slot > now) await new Promise((resolve) => setTimeout(resolve, slot - now));
}

function retryDelay(response: Response | null, attempt: number): number {
  const header = response?.headers.get("retry-after");
  const seconds = header ? Number(header) : NaN;
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds, 30) * 1_000;
  return 1_500 * 2 ** attempt;
}

/** Statuses that will not change on retry: the file is gone or access is not allowed. */
const PERMANENT_STATUSES = new Set([400, 401, 403, 404, 410, 451]);

export class SourceError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
    this.name = "SourceError";
  }

  /** True when retrying will not help. */
  get permanent(): boolean {
    return this.status !== null && PERMANENT_STATUSES.has(this.status);
  }
}

export interface FetchOptions {
  attempts?: number;
  /** Large files such as catalog indexes need longer than the default 30 seconds. */
  timeoutMs?: number;
}

export async function politeFetch(
  url: string,
  { attempts = 3, timeoutMs = DEFAULT_TIMEOUT_MS }: FetchOptions = {},
): Promise<Response> {
  const host = new URL(url).host;
  let lastStatus: number | null = null;
  for (let attempt = 0; attempt < attempts; attempt++) {
    await waitForHost(host);
    let response: Response | null = null;
    try {
      response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(timeoutMs) });
      if (response.ok) return response;
      lastStatus = response.status;
      if (!RETRYABLE.has(response.status)) break;
    } catch {
      lastStatus = null;
    }
    if (attempt < attempts - 1) await new Promise((resolve) => setTimeout(resolve, retryDelay(response, attempt)));
  }
  throw new SourceError(`Request to ${host} failed${lastStatus ? ` with status ${lastStatus}` : ""}`, lastStatus);
}

export async function fetchText(url: string, options?: FetchOptions): Promise<string> {
  return (await politeFetch(url, options)).text();
}

export async function fetchJson<T>(url: string, options?: FetchOptions): Promise<T> {
  return (await (await politeFetch(url, options)).json()) as T;
}

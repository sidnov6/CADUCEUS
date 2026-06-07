// ============================================================================
// Server-side HTTP helper for live free-data integrations.
// All external clinical/genomic APIs are called from the Node runtime (never
// the browser) so we sidestep CORS and can attach a contact email per the
// NCBI / openFDA etiquette. Adds timeout, one retry, and a small in-memory
// TTL cache so repeated agent lookups within a session don't hammer the APIs.
// ============================================================================

// Identify ourselves politely (NCBI E-utilities & openFDA ask for this).
export const CONTACT = "caduceus-demo (research prototype)";

interface CacheEntry {
  expires: number;
  value: unknown;
}
const cache = new Map<string, CacheEntry>();
const DEFAULT_TTL = 1000 * 60 * 30; // 30 min

export interface FetchOpts {
  timeoutMs?: number;
  ttlMs?: number;
  retries?: number;
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
  /** bypass cache for this call */
  noCache?: boolean;
}

async function rawFetch(url: string, opts: FetchOpts): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 12000);
  try {
    return await fetch(url, {
      method: opts.method ?? "GET",
      headers: {
        accept: "application/json",
        "user-agent": CONTACT,
        ...(opts.headers ?? {}),
      },
      body: opts.body,
      signal: ctrl.signal,
      // Next.js: opt out of its fetch cache; we manage our own.
      cache: "no-store",
    });
  } finally {
    clearTimeout(t);
  }
}

/** Cached JSON GET/POST. Returns `null` on any failure (callers fall back). */
export async function getJSON<T = any>(url: string, opts: FetchOpts = {}): Promise<T | null> {
  const key = `${opts.method ?? "GET"} ${url} ${opts.body ?? ""}`;
  if (!opts.noCache) {
    const hit = cache.get(key);
    if (hit && hit.expires > Date.now()) return hit.value as T;
  }
  const retries = opts.retries ?? 1;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await rawFetch(url, opts);
      if (!res.ok) {
        // 429 / 5xx → brief backoff then retry
        if ((res.status === 429 || res.status >= 500) && attempt < retries) {
          await sleep(400 * (attempt + 1));
          continue;
        }
        return null;
      }
      const ct = res.headers.get("content-type") ?? "";
      const value = ct.includes("json") ? await res.json() : await res.text();
      cache.set(key, { value, expires: Date.now() + (opts.ttlMs ?? DEFAULT_TTL) });
      return value as T;
    } catch {
      if (attempt < retries) {
        await sleep(300 * (attempt + 1));
        continue;
      }
      return null;
    }
  }
  return null;
}

/** Cached text GET (for non-JSON endpoints like E-utilities efetch XML). */
export async function getText(url: string, opts: FetchOpts = {}): Promise<string | null> {
  const v = await getJSON<string>(url, { ...opts, headers: { accept: "text/plain,*/*", ...(opts.headers ?? {}) } });
  return typeof v === "string" ? v : v == null ? null : JSON.stringify(v);
}

/** Run several lookups concurrently, tolerating individual failures. */
export async function allSettledJSON<T = any>(urls: string[], opts: FetchOpts = {}): Promise<(T | null)[]> {
  return Promise.all(urls.map((u) => getJSON<T>(u, opts)));
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export function clearLiveCache() {
  cache.clear();
}

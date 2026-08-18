/**
 * In-memory per-IP token bucket. Fine for a local/demo deployment only —
 * state is per-process and resets on restart, so this is NOT production-grade
 * rate limiting. Swap for a shared store (e.g. Redis) before deploying publicly.
 */

const BUCKET_CAPACITY = 10;
const REFILL_PER_MS = BUCKET_CAPACITY / 60_000; // 10 requests / minute

type Bucket = { tokens: number; lastRefill: number };

const buckets = new Map<string, Bucket>();

export function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { tokens: BUCKET_CAPACITY, lastRefill: now };

  const elapsed = now - bucket.lastRefill;
  bucket.tokens = Math.min(BUCKET_CAPACITY, bucket.tokens + elapsed * REFILL_PER_MS);
  bucket.lastRefill = now;

  if (bucket.tokens < 1) {
    buckets.set(key, bucket);
    return false;
  }

  bucket.tokens -= 1;
  buckets.set(key, bucket);
  return true;
}

/**
 * X-Forwarded-For is client-suppliable and cannot be trusted unless a proxy in
 * front of this app is known to overwrite it. Only honor it when explicitly
 * opted in (TRUST_PROXY_HEADERS=1, set when deployed behind such a proxy).
 * Otherwise every request shares one bucket — spoofing the header can't buy a
 * fresh quota, it just rate-limits the whole (single-user, local/demo) app.
 */
export function getClientKey(req: Request): string {
  if (process.env.TRUST_PROXY_HEADERS === "1") {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim();
    if (ip) return ip;
  }
  return "shared";
}

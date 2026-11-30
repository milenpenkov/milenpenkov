/**
 * In-memory guards. Limits are per server instance: on serverless hosting each
 * instance has its own counters. Use a shared store (e.g. Redis) for strict global
 * limits; see docs/adr/0003-assistant-guards.md.
 */

export function createTokenBucket(opts: { capacity: number; refillPerMinute: number; maxKeys?: number; now?: () => number }) {
  const now = opts.now ?? Date.now;
  const maxKeys = opts.maxKeys ?? 5000;
  const buckets = new Map<string, { tokens: number; at: number }>();
  return {
    take(key: string) {
      const t = now();
      const b = buckets.get(key) ?? { tokens: opts.capacity, at: t };
      b.tokens = Math.min(opts.capacity, b.tokens + ((t - b.at) / 60_000) * opts.refillPerMinute);
      b.at = t;
      const ok = b.tokens >= 1;
      if (ok) b.tokens -= 1;
      buckets.delete(key);
      buckets.set(key, b);
      if (buckets.size > maxKeys) buckets.delete(buckets.keys().next().value!);
      return { ok, retryAfterSeconds: ok ? 0 : Math.ceil(((1 - b.tokens) / opts.refillPerMinute) * 60) };
    },
  };
}

export function createDailyBudget(opts: { max: number; now?: () => number }) {
  const now = opts.now ?? Date.now;
  let day = Math.floor(now() / 86_400_000);
  let used = 0;
  return {
    take() {
      const d = Math.floor(now() / 86_400_000);
      if (d !== day) { day = d; used = 0; }
      if (used >= opts.max) return false;
      used++;
      return true;
    },
    get used() { return used; },
  };
}

export function createConcurrencyLimit(max: number) {
  let active = 0;
  return {
    acquire() { if (active >= max) return null; active++; let done = false; return () => { if (!done) { done = true; active--; } }; },
    get active() { return active; },
  };
}

export function clientKey(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip") || "local";
}

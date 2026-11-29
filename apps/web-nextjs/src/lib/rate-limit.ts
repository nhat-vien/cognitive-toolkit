/**
 * In-memory sliding-window rate limiter for abuse & burst protection (`SEC-015`).
 * Suitable for per-instance Next.js edge/node protection; complement with CDN/WAF limits at edge.
 */

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const buckets = new Map<string, number[]>();

/**
 * Derives a caller bucket key from forwarded IP headers or authenticated user/session context.
 */
export function getClientRateLimitKey(request: Request, scope: string, actorId?: string | null): string {
  if (actorId) {
    return `${scope}:user:${actorId}`;
  }
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  return `${scope}:ip:${forwarded || realIp || 'local'}`;
}

/**
 * Evaluates and records a request against a sliding time window.
 */
export function checkRateLimit(
  key: string,
  options?: { maxRequests?: number; windowMs?: number; nowMs?: number },
): RateLimitDecision {
  const maxRequests = Math.max(1, options?.maxRequests ?? Number(process.env.HAVEN_RATE_LIMIT_MAX || '60'));
  const windowMs = Math.max(1000, options?.windowMs ?? Number(process.env.HAVEN_RATE_LIMIT_WINDOW_MS || '60000'));
  const now = options?.nowMs ?? Date.now();
  const cutoff = now - windowMs;

  const history = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);
  if (history.length >= maxRequests) {
    const oldest = history[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, history);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  history.push(now);
  buckets.set(key, history);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - history.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Clears in-memory buckets between automated tests.
 */
export function resetRateLimitStoreForTests(): void {
  buckets.clear();
}

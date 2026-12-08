export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get('X-Forwarded-For');
  if (forwarded) return forwarded.split(',')[0].trim();
  return '127.0.0.1';
}

export async function checkRateLimit(
  request: Request,
  rateLimiter: RateLimit | undefined,
  scope: string
): Promise<{ success: boolean }> {
  if (!rateLimiter) {
    return { success: true };
  }
  const ip = getClientIp(request);
  return rateLimiter.limit({ key: `${scope}:${ip}` });
}

const memoryBuckets = new Map<string, number>();

/**
 * Enforces a global site-wide rate limit for the public AI chatbot (default: 15 requests/minute).
 */
export async function checkGlobalAgentRateLimit(
  kv: KVNamespace | undefined,
  maxPerMinute = 15,
  nowMs = Date.now()
): Promise<{ allowed: boolean; count: number }> {
  const minuteBucket = Math.floor(nowMs / 60_000);
  const key = `ratelimit:agent:global:${minuteBucket}`;

  if (!kv) {
    const current = memoryBuckets.get(key) ?? 0;
    if (current >= maxPerMinute) {
      return { allowed: false, count: current };
    }
    memoryBuckets.set(key, current + 1);
    return { allowed: true, count: current + 1 };
  }

  const raw = await kv.get(key);
  const current = raw ? Number.parseInt(raw, 10) : 0;
  const safeCount = Number.isFinite(current) ? current : 0;

  if (safeCount >= maxPerMinute) {
    return { allowed: false, count: safeCount };
  }

  await kv.put(key, String(safeCount + 1), { expirationTtl: 120 });
  return { allowed: true, count: safeCount + 1 };
}

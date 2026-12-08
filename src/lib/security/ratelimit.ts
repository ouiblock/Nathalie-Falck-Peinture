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

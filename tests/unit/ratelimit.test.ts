import { describe, expect, it } from 'vitest';
import { checkGlobalAgentRateLimit } from '@/lib/security/ratelimit';

describe('Global AI chatbot rate limiter (15 req/min)', () => {
  it('allows up to 15 requests in the same minute and blocks the 16th', async () => {
    const fixedNow = 1_765_200_000_000;
    for (let i = 1; i <= 15; i++) {
      const res = await checkGlobalAgentRateLimit(undefined, 15, fixedNow);
      expect(res.allowed).toBe(true);
      expect(res.count).toBe(i);
    }
    const blocked = await checkGlobalAgentRateLimit(undefined, 15, fixedNow);
    expect(blocked.allowed).toBe(false);
    expect(blocked.count).toBe(15);
  });
});

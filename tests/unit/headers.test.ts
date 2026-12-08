import { describe, expect, it } from 'vitest';
import { applySecurityHeaders, isSameOriginRequest, SECURITY_HEADERS } from '@/lib/security/headers';

describe('Security headers & CSRF origin check', () => {
  it('applies all required security headers', () => {
    const res = applySecurityHeaders(new Response('ok'));
    for (const [key, val] of Object.entries(SECURITY_HEADERS)) {
      expect(res.headers.get(key)).toBe(val);
    }
  });

  it('allows GET requests without Origin', () => {
    const req = new Request('https://nathaliefalck.fr/admin', { method: 'GET' });
    expect(isSameOriginRequest(req)).toBe(true);
  });

  it('accepts POST with matching Origin and rejects cross-origin POST', () => {
    const good = new Request('https://nathaliefalck.fr/api/admin/settings', {
      method: 'POST',
      headers: { Origin: 'https://nathaliefalck.fr' },
    });
    const evil = new Request('https://nathaliefalck.fr/api/admin/settings', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    const missing = new Request('https://nathaliefalck.fr/api/admin/settings', {
      method: 'POST',
    });

    expect(isSameOriginRequest(good)).toBe(true);
    expect(isSameOriginRequest(evil)).toBe(false);
    expect(isSameOriginRequest(missing)).toBe(false);
  });
});

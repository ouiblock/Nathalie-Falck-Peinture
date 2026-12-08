import { describe, expect, it } from 'vitest';
import { constantTimeEqual, generateOrderAccessCode, sha256Hex } from '@/lib/security/crypto';

describe('Order access code crypto helpers', () => {
  it('generates XXXX-XXXX-XXXX high-entropy codes without ambiguous characters', () => {
    const code1 = generateOrderAccessCode();
    const code2 = generateOrderAccessCode();
    expect(code1).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(code1).not.toBe(code2);
  });

  it('produces deterministic SHA-256 hex normalized to uppercase/trimmed', async () => {
    const h1 = await sha256Hex('  k7m9-p2xq-4r8v  ');
    const h2 = await sha256Hex('K7M9-P2XQ-4R8V');
    expect(h1).toHaveLength(64);
    expect(h1).toBe(h2);
  });

  it('compares hashes in constant time', async () => {
    const h1 = await sha256Hex('AAAA-BBBB-CCCC');
    const h2 = await sha256Hex('AAAA-BBBB-CCCD');
    expect(constantTimeEqual(h1, h1)).toBe(true);
    expect(constantTimeEqual(h1, h2)).toBe(false);
    expect(constantTimeEqual(h1, 'short')).toBe(false);
  });
});

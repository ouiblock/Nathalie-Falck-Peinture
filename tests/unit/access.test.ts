import { describe, expect, it } from 'vitest';
import { authenticateAdminRequest, verifyAccessToken, type JwksResponse } from '@/lib/security/access';

function toBase64Url(input: ArrayBuffer | Uint8Array | string): string {
  const bytes =
    typeof input === 'string'
      ? new TextEncoder().encode(input)
      : input instanceof Uint8Array
        ? input
        : new Uint8Array(input);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function createTestJwt(
  payload: Record<string, unknown>,
  privateKey: CryptoKey,
  kid = 'test-kid'
): Promise<string> {
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const body = toBase64Url(JSON.stringify(payload));
  const data = new TextEncoder().encode(`${header}.${body}`);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, data);
  return `${header}.${body}.${toBase64Url(sig)}`;
}

describe('Cloudflare Access JWT guard', () => {
  const teamDomain = 'artean.cloudflareaccess.com';
  const expectedAud = 'aud-123';

  it('accepts a valid RS256 Access JWT and extracts role', async () => {
    const keyPair = await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify']
    );

    const publicJwk = (await crypto.subtle.exportKey('jwk', keyPair.publicKey)) as JsonWebKey;
    const jwks: JwksResponse = { keys: [{ ...publicJwk, kid: 'test-kid', alg: 'RS256' }] };

    const now = Math.floor(Date.now() / 1000);
    const token = await createTestJwt(
      {
        aud: [expectedAud],
        iss: `https://${teamDomain}`,
        exp: now + 300,
        sub: 'user-1',
        email: 'nathalie@nathaliefalck.fr',
        role: 'readonly',
      },
      keyPair.privateKey
    );

    const identity = await verifyAccessToken(token, {
      teamDomain,
      expectedAud,
      nowSeconds: now,
      fetchJwks: async () => jwks,
    });

    expect(identity).toEqual({
      email: 'nathalie@nathaliefalck.fr',
      sub: 'user-1',
      role: 'readonly',
    });
  });

  it('rejects expired JWT or wrong aud', async () => {
    const keyPair = await crypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256',
      },
      true,
      ['sign', 'verify']
    );
    const publicJwk = (await crypto.subtle.exportKey('jwk', keyPair.publicKey)) as JsonWebKey;
    const jwks: JwksResponse = { keys: [{ ...publicJwk, kid: 'test-kid' }] };
    const now = Math.floor(Date.now() / 1000);

    const expired = await createTestJwt(
      { aud: expectedAud, iss: `https://${teamDomain}`, exp: now - 10, sub: 'u' },
      keyPair.privateKey
    );
    const badAud = await createTestJwt(
      { aud: 'wrong-aud', iss: `https://${teamDomain}`, exp: now + 300, sub: 'u' },
      keyPair.privateKey
    );

    expect(
      await verifyAccessToken(expired, { teamDomain, expectedAud, nowSeconds: now, fetchJwks: async () => jwks })
    ).toBeNull();
    expect(
      await verifyAccessToken(badAud, { teamDomain, expectedAud, nowSeconds: now, fetchJwks: async () => jwks })
    ).toBeNull();
  });

  it('rejects missing JWT and ignores DEV_ADMIN_BYPASS in production', async () => {
    const req = new Request('https://nathaliefalck.fr/admin');
    expect(
      await authenticateAdminRequest(req, {
        ENVIRONMENT: 'production',
        DEV_ADMIN_BYPASS: '1',
      })
    ).toBeNull();

    const devOk = await authenticateAdminRequest(req, {
      ENVIRONMENT: 'development',
      DEV_ADMIN_BYPASS: '1',
    });
    expect(devOk?.role).toBe('owner');
    expect(devOk?.bypass).toBe(true);
  });
});

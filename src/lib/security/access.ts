export type AdminRole = 'owner' | 'readonly';

export interface AccessIdentity {
  email: string;
  sub: string;
  role: AdminRole;
  bypass?: boolean;
}

export interface JwkKey extends JsonWebKey {
  kid?: string;
  alg?: string;
}

export interface JwksResponse {
  keys: JwkKey[];
}

export type JwksFetcher = (teamDomain: string) => Promise<JwksResponse>;

interface JwtHeader {
  alg?: string;
  kid?: string;
  typ?: string;
}

interface JwtPayload {
  aud?: string | string[];
  iss?: string;
  exp?: number;
  nbf?: number;
  sub?: string;
  email?: string;
  role?: string;
  custom?: { role?: string };
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeJsonSegment<T>(segment: string): T {
  const bytes = base64UrlToBytes(segment);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text) as T;
}

const jwksCache = new Map<string, { expiresAt: number; data: JwksResponse }>();

export const defaultJwksFetcher: JwksFetcher = async (teamDomain: string) => {
  const now = Date.now();
  const cached = jwksCache.get(teamDomain);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }
  const url = `https://${teamDomain}/cdn-cgi/access/certs`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Failed to fetch Cloudflare Access JWKS (${res.status})`);
  }
  const data = (await res.json()) as JwksResponse;
  jwksCache.set(teamDomain, { expiresAt: now + 5 * 60 * 1000, data });
  return data;
};

function matchesAudience(aud: string | string[] | undefined, expectedAud: string): boolean {
  if (!aud) return false;
  return Array.isArray(aud) ? aud.includes(expectedAud) : aud === expectedAud;
}

function resolveRole(payload: JwtPayload): AdminRole {
  const raw = payload.role ?? payload.custom?.role;
  return raw === 'readonly' ? 'readonly' : 'owner';
}

export async function verifyAccessToken(
  token: string,
  options: {
    teamDomain: string;
    expectedAud: string;
    nowSeconds?: number;
    fetchJwks?: JwksFetcher;
  }
): Promise<AccessIdentity | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  let header: JwtHeader;
  let payload: JwtPayload;
  try {
    header = decodeJsonSegment<JwtHeader>(parts[0]);
    payload = decodeJsonSegment<JwtPayload>(parts[1]);
  } catch {
    return null;
  }

  if (header.alg !== 'RS256') return null;

  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= now) return null;
  if (typeof payload.nbf === 'number' && payload.nbf > now + 60) return null;

  const expectedIss = `https://${options.teamDomain}`;
  if (payload.iss !== expectedIss) return null;
  if (!matchesAudience(payload.aud, options.expectedAud)) return null;

  let jwks: JwksResponse;
  try {
    const fetcher = options.fetchJwks ?? defaultJwksFetcher;
    jwks = await fetcher(options.teamDomain);
  } catch {
    return null;
  }

  const candidateKeys = jwks.keys.filter((k) => !header.kid || k.kid === header.kid);
  if (candidateKeys.length === 0) return null;

  const signedInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const signature = base64UrlToBytes(parts[2]);

  for (const jwk of candidateKeys) {
    try {
      const cryptoKey = await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify']
      );
      const valid = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        cryptoKey,
        signature as BufferSource,
        signedInput as BufferSource
      );
      if (valid) {
        return {
          email: payload.email ?? 'admin@nathaliefalck.fr',
          sub: payload.sub ?? 'unknown',
          role: resolveRole(payload),
        };
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function extractAccessToken(request: Request): string | null {
  const headerToken = request.headers.get('Cf-Access-Jwt-Assertion');
  if (headerToken) return headerToken.trim();

  const cookie = request.headers.get('Cookie');
  if (!cookie) return null;
  for (const pair of cookie.split(';')) {
    const [k, ...rest] = pair.trim().split('=');
    if (k === 'CF_Authorization') {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

export async function authenticateAdminRequest(
  request: Request,
  env: Partial<Env>,
  fetchJwks?: JwksFetcher
): Promise<AccessIdentity | null> {
  if (env.DEV_ADMIN_BYPASS === '1' && env.ENVIRONMENT !== 'production') {
    return {
      email: 'dev-admin@nathaliefalck.fr',
      sub: 'dev-bypass',
      role: 'owner',
      bypass: true,
    };
  }

  const teamDomain = env.CF_ACCESS_TEAM_DOMAIN;
  const expectedAud = env.CF_ACCESS_AUD;
  if (!teamDomain || !expectedAud) return null;

  const token = extractAccessToken(request);
  if (!token) return null;

  return verifyAccessToken(token, { teamDomain, expectedAud, fetchJwks });
}

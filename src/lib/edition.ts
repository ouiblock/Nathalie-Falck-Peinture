export type SiteEdition = 'eu' | 'intl';

interface CloudflareGeo {
  continent?: string;
  country?: string;
}

export function isDotComHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === 'nathaliefalck.com' || host === 'www.nathaliefalck.com' || host.endsWith('.nathaliefalck.com');
}

export function isDotFrHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return host === 'nathaliefalck.fr' || host === 'www.nathaliefalck.fr' || host.endsWith('.nathaliefalck.fr');
}

function readEditionCookie(cookieHeader: string | null): SiteEdition | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)nf_edition=(eu|intl)(?:;|$)/i);
  if (!match) return null;
  return match[1].toLowerCase() === 'intl' ? 'intl' : 'eu';
}

export function resolveSiteEdition(
  request: Request,
  url: URL
): {
  edition: SiteEdition;
  reason: 'query' | 'dotcom' | 'non-eu' | 'cookie' | 'default';
  setCookie?: SiteEdition;
} {
  // 1. Explicit preview/switch query parameter (?edition=intl | ?edition=eu)
  const qp = url.searchParams.get('edition')?.toLowerCase();
  if (qp === 'intl' || qp === 'eu') {
    return { edition: qp, reason: 'query', setCookie: qp };
  }

  // 2. Hostname .com ALWAYS serves the International Ultra-Luxury Maison
  if (isDotComHost(url.hostname)) {
    return { edition: 'intl', reason: 'dotcom' };
  }

  // 3. Explicit visitor cookie preference (when not on .com)
  const cookiePref = readEditionCookie(request.headers.get('cookie'));
  if (cookiePref) {
    return { edition: cookiePref, reason: 'cookie' };
  }

  // 4. Cloudflare Edge Geolocation: non-European connections -> International Edition
  const cf = (request as Request & { cf?: CloudflareGeo }).cf;
  const continent = cf?.continent?.toUpperCase();
  if (continent && continent !== 'EU') {
    return { edition: 'intl', reason: 'non-eu' };
  }

  // 5. Default (.fr in Europe, workers.dev in Europe, localhost) -> European French Edition
  return { edition: 'eu', reason: 'default' };
}

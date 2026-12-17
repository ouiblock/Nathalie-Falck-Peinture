import { describe, expect, it } from 'vitest';
import { resolveSiteEdition } from '@/lib/edition';

function makeReq(urlStr: string, opts?: { continent?: string; country?: string; cookie?: string }): [Request, URL] {
  const url = new URL(urlStr);
  const headers = new Headers();
  if (opts?.cookie) headers.set('cookie', opts.cookie);
  const req = new Request(urlStr, { headers });
  if (opts?.continent || opts?.country) {
    Object.defineProperty(req, 'cf', {
      value: { continent: opts.continent, country: opts.country },
      configurable: true,
    });
  }
  return [req, url];
}

describe('resolveSiteEdition', () => {
  it('routes nathaliefalck.com to International edition even from Europe', () => {
    const [req, url] = makeReq('https://www.nathaliefalck.com/', { continent: 'EU', country: 'FR' });
    expect(resolveSiteEdition(req, url).edition).toBe('intl');
  });

  it('routes non-European connections on .fr to International edition', () => {
    const [reqUae, urlUae] = makeReq('https://www.nathaliefalck.fr/', { continent: 'AS', country: 'AE' });
    expect(resolveSiteEdition(reqUae, urlUae)).toMatchObject({ edition: 'intl', reason: 'non-eu' });

    const [reqUs, urlUs] = makeReq('https://nathaliefalck.fr/', { continent: 'NA', country: 'US' });
    expect(resolveSiteEdition(reqUs, urlUs)).toMatchObject({ edition: 'intl', reason: 'non-eu' });
  });

  it('routes European connections on .fr to European edition', () => {
    const [req, url] = makeReq('https://www.nathaliefalck.fr/', { continent: 'EU', country: 'FR' });
    expect(resolveSiteEdition(req, url).edition).toBe('eu');
  });

  it('supports explicit ?edition=intl and ?edition=eu overrides', () => {
    const [reqIntl, urlIntl] = makeReq('https://nathalie-falck.ouiblock.workers.dev/?edition=intl', {
      continent: 'EU',
      country: 'FR',
    });
    expect(resolveSiteEdition(reqIntl, urlIntl)).toMatchObject({ edition: 'intl', setCookie: 'intl' });

    const [reqEu, urlEu] = makeReq('https://www.nathaliefalck.fr/?edition=eu', {
      continent: 'AS',
      country: 'JP',
    });
    expect(resolveSiteEdition(reqEu, urlEu)).toMatchObject({ edition: 'eu', setCookie: 'eu' });
  });
});

import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { resolveSiteEdition } from '@/lib/edition';
import { authenticateAdminRequest } from '@/lib/security/access';
import { applySecurityHeaders, isSameOriginRequest } from '@/lib/security/headers';
import { checkRateLimit } from '@/lib/security/ratelimit';

const RATE_LIMITED_PREFIXES = ['/api/contact', '/api/checkout', '/api/agent', '/api/orders/lookup', '/api/rgpd', '/api/artist-brief'];

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/api/admin/');
}

function isRateLimitedPath(pathname: string): boolean {
  return RATE_LIMITED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // Domain (.com vs .fr) & Cloudflare Edge Geolocation (EU vs Non-EU) routing
  if ((method === 'GET' || method === 'HEAD') && (pathname === '/' || pathname === '/boutique' || pathname === '/boutique/')) {
    const resolved = resolveSiteEdition(request, url);

    // Block European-only Shop (/boutique) for .com & non-EU connections
    if ((pathname === '/boutique' || pathname === '/boutique/') && resolved.edition === 'intl') {
      const target = new URL('/', url);
      const res = new Response(null, {
        status: 302,
        headers: {
          Location: target.toString(),
          Vary: 'CF-IPCountry, Host',
        },
      });
      return applySecurityHeaders(res);
    }

    // Persist explicit visitor preference cookie when ?edition=eu|intl is passed
    if (resolved.setCookie) {
      context.cookies.set('nf_edition', resolved.setCookie, {
        path: '/',
        maxAge: 2592000,
        sameSite: 'lax',
        secure: url.protocol === 'https:',
      });
    }

    // Serve ultra-high-end International Maison seamlessly on / for .com or non-EU visitors
    if (pathname === '/' && resolved.edition === 'intl') {
      const rewritten = await next('/international');
      rewritten.headers.set('Vary', 'CF-IPCountry, Host');
      return applySecurityHeaders(rewritten);
    }

    if (pathname === '/') {
      const res = await next();
      res.headers.set('Vary', 'CF-IPCountry, Host');
      return applySecurityHeaders(res);
    }
  }

  if (isRateLimitedPath(pathname)) {
    const { success } = await checkRateLimit(request, env.RATE_LIMITER, pathname);
    if (!success) {
      return applySecurityHeaders(
        new Response(JSON.stringify({ error: 'Trop de requêtes. Veuillez réessayer dans un instant.' }), {
          status: 429,
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Retry-After': '60' },
        })
      );
    }
  }

  if (isAdminPath(pathname)) {
    const identity = await authenticateAdminRequest(request, env);
    if (!identity) {
      const isApi = pathname.startsWith('/api/');
      return applySecurityHeaders(
        new Response(
          isApi
            ? JSON.stringify({ error: 'Accès refusé : authentification Cloudflare Access requise.' })
            : 'Accès refusé (403) — Authentification Cloudflare Access requise.',
          {
            status: 403,
            headers: {
              'Content-Type': isApi ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
              'Cache-Control': 'no-store',
            },
          }
        )
      );
    }

    if (identity.role === 'readonly' && method !== 'GET' && method !== 'HEAD') {
      return applySecurityHeaders(
        new Response(JSON.stringify({ error: 'Action interdite en mode lecture seule.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
        })
      );
    }

    if (pathname.startsWith('/api/admin/') && !isSameOriginRequest(request)) {
      return applySecurityHeaders(
        new Response(JSON.stringify({ error: 'Origine de requête invalide (CSRF).' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
        })
      );
    }

    context.locals.admin = identity;
  }

  const response = await next();
  if (isAdminPath(pathname)) {
    response.headers.set('Cache-Control', 'no-store');
  }
  return applySecurityHeaders(response);
});

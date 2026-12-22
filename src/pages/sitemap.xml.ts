import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { EU_ORIGIN, INTL_ORIGIN } from '@/lib/seo';

export const prerender = false;

interface UrlEntry {
  loc: string;
  lastmod?: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  alternates?: Array<{ hreflang: string; href: string }>;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ url }) => {
  const isIntl = url.hostname.endsWith('.com');
  const today = new Date().toISOString().slice(0, 10);

  const homeAlternates = [
    { hreflang: 'fr', href: `${EU_ORIGIN}/` },
    { hreflang: 'de', href: `${EU_ORIGIN}/` },
    { hreflang: 'es', href: `${EU_ORIGIN}/` },
    { hreflang: 'it', href: `${EU_ORIGIN}/` },
    { hreflang: 'en', href: `${INTL_ORIGIN}/` },
    { hreflang: 'ru', href: `${INTL_ORIGIN}/` },
    { hreflang: 'zh', href: `${INTL_ORIGIN}/` },
    { hreflang: 'ja', href: `${INTL_ORIGIN}/` },
    { hreflang: 'ar', href: `${INTL_ORIGIN}/` },
    { hreflang: 'x-default', href: `${INTL_ORIGIN}/` },
  ];

  const portfolioAlternates = [
    { hreflang: 'fr', href: `${EU_ORIGIN}/portfolio` },
    { hreflang: 'de', href: `${EU_ORIGIN}/portfolio` },
    { hreflang: 'es', href: `${EU_ORIGIN}/portfolio` },
    { hreflang: 'it', href: `${EU_ORIGIN}/portfolio` },
    { hreflang: 'en', href: `${INTL_ORIGIN}/international/portfolio` },
    { hreflang: 'ru', href: `${INTL_ORIGIN}/international/portfolio` },
    { hreflang: 'zh', href: `${INTL_ORIGIN}/international/portfolio` },
    { hreflang: 'ja', href: `${INTL_ORIGIN}/international/portfolio` },
    { hreflang: 'ar', href: `${INTL_ORIGIN}/international/portfolio` },
    { hreflang: 'x-default', href: `${INTL_ORIGIN}/international/portfolio` },
  ];

  const entries: UrlEntry[] = isIntl
    ? [
        { loc: `${INTL_ORIGIN}/`, lastmod: today, changefreq: 'weekly', priority: '1.0', alternates: homeAlternates },
        {
          loc: `${INTL_ORIGIN}/international/portfolio`,
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.9',
          alternates: portfolioAlternates,
        },
        { loc: `${INTL_ORIGIN}/donnees-personnelles`, lastmod: today, changefreq: 'monthly', priority: '0.3' },
      ]
    : [
        { loc: `${EU_ORIGIN}/`, lastmod: today, changefreq: 'daily', priority: '1.0', alternates: homeAlternates },
        {
          loc: `${EU_ORIGIN}/portfolio`,
          lastmod: today,
          changefreq: 'weekly',
          priority: '0.9',
          alternates: portfolioAlternates,
        },
        { loc: `${EU_ORIGIN}/tarifs`, lastmod: today, changefreq: 'weekly', priority: '0.85' },
        { loc: `${EU_ORIGIN}/boutique`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
        { loc: `${EU_ORIGIN}/blog`, lastmod: today, changefreq: 'weekly', priority: '0.8' },
        { loc: `${EU_ORIGIN}/donnees-personnelles`, lastmod: today, changefreq: 'monthly', priority: '0.3' },
      ];

  // Append published blog articles on EU edition from D1
  if (!isIntl && env?.DB) {
    try {
      const posts = await env.DB.prepare(
        "SELECT slug, updated_at FROM blog_posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 200"
      ).all<{ slug: string; updated_at: string }>();
      for (const p of posts.results) {
        entries.push({
          loc: `${EU_ORIGIN}/blog/${encodeURIComponent(p.slug)}`,
          lastmod: (p.updated_at || today).slice(0, 10),
          changefreq: 'monthly',
          priority: '0.75',
        });
      }
    } catch {
      /* ignore if blog table unavailable */
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map((entry) => {
    const alts = (entry.alternates ?? [])
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(a.hreflang)}" href="${escapeXml(a.href)}" />`)
      .join('\n');
    return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    ${entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : ''}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>${alts ? `\n${alts}` : ''}
  </url>`;
  })
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    },
  });
};

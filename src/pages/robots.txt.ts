import type { APIRoute } from 'astro';
import { EU_ORIGIN, INTL_ORIGIN } from '@/lib/seo';

export const prerender = false;

export const GET: APIRoute = ({ url }) => {
  const isIntl = url.hostname.endsWith('.com');
  const origin = isIntl ? INTL_ORIGIN : EU_ORIGIN;

  const lines = [
    '# Nathalie Falck — Robots & AI Search (GEO) Policy',
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/',
    'Disallow: /questionnaire-artiste',
    'Disallow: /suivi',
    '',
    '# Explicitly welcome AI Answer Engines (GEO)',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    'User-agent: Applebot-Extended',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    `# LLMs Knowledge Index: ${origin}/llms.txt`,
    `# LLMs Full Reference: ${origin}/llms-full.txt`,
  ];

  return new Response(`${lines.join('\n')}\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

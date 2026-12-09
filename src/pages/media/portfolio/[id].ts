import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const id = params.id ?? '';
  if (!id || id.includes('/') || id.includes('..')) {
    return new Response('Invalid id', { status: 400 });
  }

  const row = await env.DB.prepare('SELECT content_type, data FROM portfolio_media WHERE id = ?1 LIMIT 1')
    .bind(id)
    .first<{ content_type: string; data: ArrayBuffer | number[] | Uint8Array }>();

  if (!row || !row.data) {
    return new Response('Not found', { status: 404 });
  }

  const bytes = row.data instanceof Uint8Array ? row.data : new Uint8Array(row.data);
  const body = new Uint8Array(bytes).buffer;
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': row.content_type || 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};

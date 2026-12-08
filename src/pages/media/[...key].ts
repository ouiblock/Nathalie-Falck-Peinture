import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const GET: APIRoute = async ({ params }) => {
  const rawKey = params.key;
  if (!rawKey || rawKey.includes('..') || rawKey.startsWith('/')) {
    return new Response('Invalid key', { status: 400 });
  }

  if (!env.MEDIA) {
    return new Response('Media storage not configured', { status: 404 });
  }
  const object = await env.MEDIA.get(rawKey);
  if (!object) {
    return new Response('Not found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/octet-stream');
  }

  return new Response(object.body, { headers });
};

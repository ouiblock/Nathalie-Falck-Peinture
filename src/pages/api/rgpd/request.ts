import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';

export const prerender = false;

const RgpdRequestSchema = z.object({
  email: z.string().trim().email('Adresse email invalide.').max(180),
  request_type: z.enum(['export', 'delete', 'rectify']),
  order_number: z.string().trim().max(40).optional().default(''),
  details: z.string().trim().max(1500).optional().default(''),
});

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const parsed = RgpdRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: parsed.error.issues[0]?.message ?? 'Demande invalide.' }, 400);
  }

  const { email, request_type, order_number, details } = parsed.data;
  const id = `rgpd-${crypto.randomUUID()}`;
  const now = new Date().toISOString();

  await env.DB.prepare(
    'INSERT INTO rgpd_requests (id, email, request_type, order_number, details, status, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)'
  )
    .bind(id, email.toLowerCase(), request_type, order_number.toUpperCase(), details, 'pending', now)
    .run();

  return json({
    ok: true,
    reference: id.slice(0, 13).toUpperCase(),
    message:
      'Votre demande relative à vos données personnelles a bien été enregistrée. Elle sera traitée sous 30 jours maximum conformément au RGPD.',
  });
};

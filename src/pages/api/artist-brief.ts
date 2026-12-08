import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { constantTimeEqual, sha256Hex } from '@/lib/security/crypto';

export const prerender = false;

// SHA-256 of "123456"
const ACCESS_PASSWORD_HASH = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';

const BriefRequestSchema = z.object({
  password: z.string().min(1).max(64),
  action: z.enum(['unlock', 'save']),
  answers: z.record(z.string(), z.string().max(5000)).optional(),
});

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json().catch(() => null);
  const parsed = BriefRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json({ error: 'Requête invalide.' }, 400);
  }

  const providedHash = await sha256Hex(parsed.data.password);
  if (!constantTimeEqual(providedHash, ACCESS_PASSWORD_HASH)) {
    return json({ error: 'Mot de passe incorrect.' }, 401);
  }

  if (parsed.data.action === 'unlock') {
    const row = await env.DB.prepare('SELECT payload_json, updated_at FROM artist_brief_responses WHERE id = ?1')
      .bind('nathalie-main')
      .first<{ payload_json: string; updated_at: string }>();

    let answers: Record<string, string> = {};
    if (row?.payload_json) {
      try {
        answers = JSON.parse(row.payload_json) as Record<string, string>;
      } catch {
        answers = {};
      }
    }

    return json({ ok: true, answers, updatedAt: row?.updated_at ?? null });
  }

  const answers = parsed.data.answers ?? {};
  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO artist_brief_responses (id, payload_json, updated_at)
     VALUES (?1, ?2, ?3)
     ON CONFLICT(id) DO UPDATE SET payload_json = excluded.payload_json, updated_at = excluded.updated_at`
  )
    .bind('nathalie-main', JSON.stringify(answers), now)
    .run();

  return json({ ok: true, updatedAt: now });
};

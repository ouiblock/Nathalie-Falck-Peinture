import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { recordAdminAudit } from '@/lib/audit';

const deleteSchema = z.object({
  ids: z.array(z.string().trim().min(1).max(120)).max(200).optional(),
  all: z.boolean().optional(),
});

export const POST: APIRoute = async ({ request, locals }) => {
  const body = await request.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'Requête invalide.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  let deletedCount = 0;

  if (parsed.data.all) {
    const res = await env.DB.prepare('DELETE FROM emails_log').run();
    deletedCount = res.meta?.changes ?? 0;
  } else if (parsed.data.ids && parsed.data.ids.length > 0) {
    const uniqueIds = Array.from(new Set(parsed.data.ids));
    for (const id of uniqueIds) {
      const res = await env.DB.prepare('DELETE FROM emails_log WHERE id = ?1').bind(id).run();
      deletedCount += res.meta?.changes ?? 0;
    }
  } else {
    return new Response(JSON.stringify({ error: 'Sélectionnez au moins un email à supprimer.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: parsed.data.all ? 'emails.clear_all' : 'emails.delete',
    entity: 'emails_log',
    entityId: `${deletedCount}-rows`,
    payload: { all: Boolean(parsed.data.all), deletedCount },
  });

  return new Response(JSON.stringify({ ok: true, deletedCount }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
};

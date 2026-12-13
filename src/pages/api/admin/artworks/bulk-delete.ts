import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { recordAdminAudit } from '@/lib/audit';

const bulkActionSchema = z.object({
  ids: z.array(z.string().trim().min(1).max(120)).min(1, 'Sélectionnez au moins une œuvre.').max(100),
  action: z.enum(['trash', 'restore', 'permanent']).optional().default('trash'),
});

export const POST: APIRoute = async ({ request, locals }) => {
  const body = await request.json().catch(() => null);
  const parsed = bulkActionSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? 'Requête invalide.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const { ids, action } = parsed.data;
  const uniqueIds = Array.from(new Set(ids));
  const now = new Date().toISOString();
  let affectedCount = 0;
  let skippedCount = 0;

  for (const id of uniqueIds) {
    if (action === 'trash') {
      const res = await env.DB.prepare("UPDATE artworks SET status = 'archived', updated_at = ?1 WHERE id = ?2")
        .bind(now, id)
        .run();
      if ((res.meta?.changes ?? 0) > 0) affectedCount += 1;
      continue;
    }

    if (action === 'restore') {
      const res = await env.DB.prepare("UPDATE artworks SET status = 'available', updated_at = ?1 WHERE id = ?2")
        .bind(now, id)
        .run();
      if ((res.meta?.changes ?? 0) > 0) affectedCount += 1;
      continue;
    }

    // Permanent delete: skip if referenced by an order
    const ref = await env.DB.prepare('SELECT id FROM order_items WHERE artwork_id = ?1 LIMIT 1')
      .bind(id)
      .first<{ id: string }>();

    if (ref) {
      skippedCount += 1;
      continue;
    }

    if (env.MEDIA) {
      const imgs = await env.DB.prepare('SELECT r2_key FROM artwork_images WHERE artwork_id = ?1')
        .bind(id)
        .all<{ r2_key: string }>();
      for (const img of imgs.results) {
        if (img.r2_key && !img.r2_key.startsWith('/demo/')) {
          await env.MEDIA.delete(img.r2_key).catch(() => {});
        }
      }
    }

    const res = await env.DB.prepare('DELETE FROM artworks WHERE id = ?1').bind(id).run();
    if ((res.meta?.changes ?? 0) > 0) {
      affectedCount += 1;
    }
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: `artwork.bulk_${action}`,
    entity: 'artwork',
    entityId: `${affectedCount}-items`,
    payload: { requested: uniqueIds.length, affectedCount, skippedCount },
  });

  return new Response(JSON.stringify({ ok: true, affectedCount, skippedCount }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
};

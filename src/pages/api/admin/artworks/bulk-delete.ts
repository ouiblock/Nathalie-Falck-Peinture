import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { recordAdminAudit } from '@/lib/audit';

const bulkDeleteSchema = z.object({
  ids: z.array(z.string().trim().min(1).max(120)).min(1, 'Sélectionnez au moins une œuvre.').max(100),
});

export const POST: APIRoute = async ({ request, locals }) => {
  const body = await request.json().catch(() => null);
  const parsed = bulkDeleteSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? 'Requête invalide.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const uniqueIds = Array.from(new Set(parsed.data.ids));
  let deletedCount = 0;
  let skippedCount = 0;

  for (const id of uniqueIds) {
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
      deletedCount += 1;
    }
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'artwork.bulk_delete',
    entity: 'artwork',
    entityId: `${deletedCount}-items`,
    payload: { requested: uniqueIds.length, deletedCount, skippedCount },
  });

  return new Response(JSON.stringify({ ok: true, deletedCount, skippedCount }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
};

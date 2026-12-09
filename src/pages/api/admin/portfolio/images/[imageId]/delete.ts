import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { extractPortfolioMediaId } from '@/lib/portfolio-upload';

export const prerender = false;

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const imageId = params.imageId ?? '';
  const row = await env.DB.prepare('SELECT id, work_id, src FROM portfolio_images WHERE id = ?1 LIMIT 1')
    .bind(imageId)
    .first<{ id: string; work_id: string; src: string }>();

  if (!row) {
    return redirect('/admin/portfolio', 303);
  }

  const statements: D1PreparedStatement[] = [
    env.DB.prepare('DELETE FROM portfolio_images WHERE id = ?1').bind(imageId),
  ];
  const mediaId = extractPortfolioMediaId(row.src);
  if (mediaId) {
    statements.push(env.DB.prepare('DELETE FROM portfolio_media WHERE id = ?1').bind(mediaId));
  }
  await env.DB.batch(statements);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'portfolio.image_delete',
    entity: 'portfolio_image',
    entityId: imageId,
    payload: { workId: row.work_id },
  });

  return redirect(`/admin/portfolio/${row.work_id}?msg=${encodeURIComponent('Photo supprimée.')}`, 303);
};

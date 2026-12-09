import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getPortfolioWork } from '@/lib/portfolio';
import { extractPortfolioMediaId } from '@/lib/portfolio-upload';

export const prerender = false;

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = params.id ?? '';
  const work = await getPortfolioWork(env.DB, id);
  if (!work) {
    return redirect('/admin/portfolio', 303);
  }

  const statements: D1PreparedStatement[] = [];
  for (const img of work.images) {
    const mediaId = extractPortfolioMediaId(img.src);
    if (mediaId) {
      statements.push(env.DB.prepare('DELETE FROM portfolio_media WHERE id = ?1').bind(mediaId));
    }
  }
  statements.push(env.DB.prepare('DELETE FROM portfolio_images WHERE work_id = ?1').bind(id));
  statements.push(env.DB.prepare('DELETE FROM portfolio_works WHERE id = ?1').bind(id));

  await env.DB.batch(statements);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'portfolio.delete',
    entity: 'portfolio_work',
    entityId: id,
    payload: { title: work.title },
  });

  return redirect(`/admin/portfolio?msg=${encodeURIComponent(`Œuvre « ${work.title} » supprimée.`)}`, 303);
};

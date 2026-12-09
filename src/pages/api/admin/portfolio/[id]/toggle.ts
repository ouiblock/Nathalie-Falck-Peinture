import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';

export const prerender = false;

export const POST: APIRoute = async ({ params, locals, redirect }) => {
  const id = params.id ?? '';
  const row = await env.DB.prepare('SELECT title, visible FROM portfolio_works WHERE id = ?1 LIMIT 1')
    .bind(id)
    .first<{ title: string; visible: number }>();

  if (!row) {
    return redirect('/admin/portfolio', 303);
  }

  const nextVisible = row.visible === 1 ? 0 : 1;
  await env.DB.prepare('UPDATE portfolio_works SET visible = ?1, updated_at = ?2 WHERE id = ?3')
    .bind(nextVisible, new Date().toISOString(), id)
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'portfolio.toggle_visible',
    entity: 'portfolio_work',
    entityId: id,
    payload: { visible: nextVisible === 1 },
  });

  const label = nextVisible === 1 ? 'affichée' : 'masquée';
  return redirect(`/admin/portfolio?msg=${encodeURIComponent(`Œuvre « ${row.title} » ${label}.`)}`, 303);
};

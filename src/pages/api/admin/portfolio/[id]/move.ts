import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { reorderPortfolioWork } from '@/lib/portfolio';

export const prerender = false;

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const form = await request.formData();
  const direction = form.get('direction') === 'up' ? 'up' : 'down';

  const moved = await reorderPortfolioWork(env.DB, id, direction);
  if (moved) {
    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'portfolio.reorder',
      entity: 'portfolio_work',
      entityId: id,
      payload: { direction },
    });
  }

  return redirect('/admin/portfolio', 303);
};

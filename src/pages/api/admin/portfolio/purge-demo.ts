import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';

export const prerender = false;

export const POST: APIRoute = async ({ locals, redirect }) => {
  const demoWorks = await env.DB.prepare('SELECT id FROM portfolio_works WHERE is_demo = 1').all<{ id: string }>();
  const count = demoWorks.results?.length ?? 0;

  if (count > 0) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM portfolio_images WHERE work_id IN (SELECT id FROM portfolio_works WHERE is_demo = 1)'),
      env.DB.prepare('DELETE FROM portfolio_works WHERE is_demo = 1'),
    ]);

    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'portfolio.purge_demo',
      entity: 'portfolio_work',
      entityId: 'demo-batch',
      payload: { deletedCount: count },
    });
  }

  return redirect(
    `/admin/portfolio?msg=${encodeURIComponent(`${count} œuvre(s) de démonstration supprimée(s).`)}`,
    303
  );
};

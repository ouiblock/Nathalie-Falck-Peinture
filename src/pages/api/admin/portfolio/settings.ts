import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const intro = String(form.get('portfolio_intro') ?? '').trim().slice(0, 3000);
  const cv = String(form.get('portfolio_cv') ?? '').trim().slice(0, 6000);
  const now = new Date().toISOString();

  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES ('portfolio_intro', ?1, ?2)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).bind(intro, now),
    env.DB.prepare(
      `INSERT INTO settings (key, value, updated_at) VALUES ('portfolio_cv', ?1, ?2)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).bind(cv, now),
  ]);

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'portfolio.update_settings',
    entity: 'settings',
    entityId: 'portfolio',
    payload: { introLength: intro.length, cvLength: cv.length },
  });

  return redirect(`/admin/portfolio?msg=${encodeURIComponent('Texte de démarche et CV enregistrés.')}`, 303);
};

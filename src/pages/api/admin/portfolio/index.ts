import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { nextPortfolioPosition, type PortfolioAvailability } from '@/lib/portfolio';
import { uploadPortfolioImage } from '@/lib/portfolio-upload';
import { slugify } from '@/lib/schemas';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const title = String(form.get('title') ?? '').trim();
  const series = String(form.get('series') ?? '').trim();
  const year = String(form.get('year') ?? '').trim();
  const technique = String(form.get('technique') ?? '').trim();
  const dimensions = String(form.get('dimensions') ?? '').trim();
  const rawAvail = String(form.get('availability') ?? 'available');
  const availability: PortfolioAvailability =
    rawAvail === 'private' ? 'private' : rawAvail === 'exhibited' ? 'exhibited' : 'available';
  const priceOnRequest = form.get('price_on_request') === '1' ? 1 : 0;
  const visible = form.get('visible') === '1' ? 1 : 0;
  const description = String(form.get('description') ?? '').trim();

  if (title.length < 2) {
    return redirect(`/admin/portfolio/new?error=${encodeURIComponent('Le titre est obligatoire.')}`, 303);
  }

  const baseSlug = slugify(title) || `oeuvre-${crypto.randomUUID().slice(0, 6)}`;
  const existing = await env.DB.prepare('SELECT id FROM portfolio_works WHERE slug = ?1 LIMIT 1')
    .bind(baseSlug)
    .first<{ id: string }>();
  const slug = existing ? `${baseSlug}-${crypto.randomUUID().slice(0, 4)}` : baseSlug;

  const files = form
    .getAll('images')
    .filter((f): f is File => f instanceof File && f.size > 0)
    .slice(0, 4);

  const id = `pf-${crypto.randomUUID()}`;
  const position = await nextPortfolioPosition(env.DB);
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO portfolio_works
     (id, slug, title, series, year, technique, dimensions, availability, price_on_request, description, position, visible, is_demo, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 0, ?13, ?13)`
  )
    .bind(id, slug, title, series, year, technique, dimensions, availability, priceOnRequest, description, position, visible, now)
    .run();

  const uploadErrors: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const uploaded = await uploadPortfolioImage(env.DB, env.MEDIA, id, files[i]);
    if ('error' in uploaded) {
      uploadErrors.push(uploaded.error);
    } else {
      await env.DB.prepare(
        'INSERT INTO portfolio_images (id, work_id, src, alt, position, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
      )
        .bind(`pfi-${crypto.randomUUID()}`, id, uploaded.src, title, i + 1, now)
        .run();
    }
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'portfolio.create',
    entity: 'portfolio_work',
    entityId: id,
    payload: { title, imagesCount: files.length - uploadErrors.length },
  });

  const msg =
    uploadErrors.length > 0
      ? `Œuvre « ${title} » ajoutée (attention photo : ${uploadErrors[0]}).`
      : `Œuvre « ${title} » ajoutée au portfolio.`;
  return redirect(`/admin/portfolio?msg=${encodeURIComponent(msg)}`, 303);
};

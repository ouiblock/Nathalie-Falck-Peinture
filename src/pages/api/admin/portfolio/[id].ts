import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { getPortfolioWork, type PortfolioAvailability } from '@/lib/portfolio';
import { uploadPortfolioImage } from '@/lib/portfolio-upload';

export const prerender = false;

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const existing = await getPortfolioWork(env.DB, id);
  if (!existing) {
    return redirect('/admin/portfolio', 303);
  }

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
    return redirect(`/admin/portfolio/${id}?error=${encodeURIComponent('Le titre est obligatoire.')}`, 303);
  }

  const newFiles = form.getAll('images').filter((f): f is File => f instanceof File && f.size > 0);
  if (existing.images.length + newFiles.length > 4) {
    return redirect(
      `/admin/portfolio/${id}?error=${encodeURIComponent('Maximum 4 photos par œuvre. Supprimez une photo existante avant d’en ajouter.')}`,
      303
    );
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE portfolio_works
     SET title = ?1, series = ?2, year = ?3, technique = ?4, dimensions = ?5,
         availability = ?6, price_on_request = ?7, description = ?8, visible = ?9, updated_at = ?10
     WHERE id = ?11`
  )
    .bind(title, series, year, technique, dimensions, availability, priceOnRequest, description, visible, now, id)
    .run();

  let nextPos = existing.images.reduce((max, img) => Math.max(max, img.position), 0);
  const uploadErrors: string[] = [];
  for (const file of newFiles) {
    const uploaded = await uploadPortfolioImage(env.DB, env.MEDIA, id, file);
    if ('error' in uploaded) {
      uploadErrors.push(uploaded.error);
    } else {
      nextPos += 1;
      await env.DB.prepare(
        'INSERT INTO portfolio_images (id, work_id, src, alt, position, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)'
      )
        .bind(`pfi-${crypto.randomUUID()}`, id, uploaded.src, title, nextPos, now)
        .run();
    }
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'portfolio.update',
    entity: 'portfolio_work',
    entityId: id,
    payload: { title, addedImages: newFiles.length - uploadErrors.length },
  });

  if (uploadErrors.length > 0) {
    return redirect(`/admin/portfolio/${id}?error=${encodeURIComponent(uploadErrors[0])}`, 303);
  }

  return redirect(`/admin/portfolio?msg=${encodeURIComponent(`Œuvre « ${title} » mise à jour.`)}`, 303);
};

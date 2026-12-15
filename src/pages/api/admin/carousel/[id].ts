import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { buildAutoCarouselSeo, listCarouselSlides } from '@/lib/carousel';
import { extractPortfolioMediaId } from '@/lib/portfolio-upload';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const form = await request.formData();
  const action = String(form.get('action') ?? '');

  const slide = await env.DB.prepare('SELECT * FROM carousel_slides WHERE id = ?1 LIMIT 1')
    .bind(id)
    .first<{ id: string; title: string; image_src: string; position: number; published: number }>();

  if (!slide) {
    return redirect(`/admin/carrousel?err=${encodeURIComponent('Photo introuvable.')}`, 303);
  }

  const now = new Date().toISOString();

  if (action === 'delete') {
    await env.DB.prepare('DELETE FROM carousel_slides WHERE id = ?1').bind(id).run();
    const mediaId = extractPortfolioMediaId(slide.image_src);
    if (mediaId) {
      await env.DB.prepare('DELETE FROM portfolio_media WHERE id = ?1').bind(mediaId).run().catch(() => {});
    }
    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'carousel.delete',
      entity: 'carousel_slide',
      entityId: id,
      payload: { title: slide.title },
    });
    return redirect(`/admin/carrousel?msg=${encodeURIComponent('Photo supprimée du carrousel.')}`, 303);
  }

  if (action === 'toggle') {
    const nextPub = slide.published ? 0 : 1;
    await env.DB.prepare('UPDATE carousel_slides SET published = ?2, updated_at = ?3 WHERE id = ?1')
      .bind(id, nextPub, now)
      .run();
    return redirect(`/admin/carrousel?msg=${encodeURIComponent(nextPub ? 'Photo rendue visible.' : 'Photo masquée du carrousel.')}`, 303);
  }

  if (action === 'move_up' || action === 'move_down') {
    const all = await listCarouselSlides(env.DB);
    const idx = all.findIndex((s) => s.id === id);
    const targetIdx = action === 'move_up' ? idx - 1 : idx + 1;
    if (idx !== -1 && targetIdx >= 0 && targetIdx < all.length) {
      const reordered = all.slice();
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(targetIdx, 0, moved);
      await env.DB.batch(
        reordered.map((item, pos) =>
          env.DB.prepare('UPDATE carousel_slides SET position = ?2, updated_at = ?3 WHERE id = ?1').bind(item.id, pos, now)
        )
      );
    }
    return redirect('/admin/carrousel', 303);
  }

  if (action === 'update') {
    const title = String(form.get('title') ?? '').trim() || slide.title;
    const caption = String(form.get('caption') ?? '').trim();
    const autoSeo = buildAutoCarouselSeo(title, caption);
    const seoAlt = String(form.get('seo_alt') ?? '').trim() || autoSeo.seo_alt;
    const seoTitle = String(form.get('seo_title') ?? '').trim() || autoSeo.seo_title;
    const seoKeywords = String(form.get('seo_keywords') ?? '').trim() || autoSeo.seo_keywords;

    await env.DB.prepare(
      'UPDATE carousel_slides SET title = ?2, caption = ?3, seo_alt = ?4, seo_title = ?5, seo_keywords = ?6, updated_at = ?7 WHERE id = ?1'
    )
      .bind(id, title.slice(0, 140), caption.slice(0, 180), seoAlt.slice(0, 240), seoTitle.slice(0, 140), seoKeywords.slice(0, 260), now)
      .run();

    return redirect(`/admin/carrousel?msg=${encodeURIComponent('Métadonnées SEO et légende mises à jour.')}`, 303);
  }

  return redirect('/admin/carrousel', 303);
};

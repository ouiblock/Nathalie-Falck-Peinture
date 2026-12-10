import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { extractPortfolioMediaId, uploadPortfolioImage } from '@/lib/portfolio-upload';
import { getShopProduct, type ShopCategory, type ShopStatus } from '@/lib/shop';

export const prerender = false;

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const existing = await getShopProduct(env.DB, id);
  if (!existing) {
    return redirect('/admin/boutique', 303);
  }

  const form = await request.formData();
  const title = String(form.get('title') ?? '').trim();
  const category: ShopCategory = form.get('category') === 'objets' ? 'objets' : 'editions';
  const subtitle = String(form.get('subtitle') ?? '').trim();
  const description = String(form.get('description') ?? '').trim();
  const rawPrice = Number(String(form.get('price_eur') ?? '0').replace(',', '.'));
  const priceCents = Number.isFinite(rawPrice) && rawPrice > 0 ? Math.round(rawPrice * 100) : 0;
  const rawStatus = String(form.get('status') ?? 'coming_soon');
  const status: ShopStatus =
    rawStatus === 'available' || rawStatus === 'sold_out' || rawStatus === 'hidden' ? rawStatus : 'coming_soon';
  const madeToOrder = form.get('made_to_order') === '1' ? 1 : 0;
  const nonContractual = form.get('non_contractual_photo') === '1' ? 1 : 0;

  if (title.length < 2) {
    return redirect(`/admin/boutique/${id}?error=${encodeURIComponent('Le nom du produit est obligatoire.')}`, 303);
  }

  let imageSrc = existing.image_src;
  const imageFile = form.get('image');
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadPortfolioImage(env.DB, env.MEDIA, id, imageFile);
    if ('error' in uploaded) {
      return redirect(`/admin/boutique/${id}?error=${encodeURIComponent(uploaded.error)}`, 303);
    }
    const oldMediaId = extractPortfolioMediaId(existing.image_src);
    if (oldMediaId) {
      await env.DB.prepare('DELETE FROM portfolio_media WHERE id = ?1').bind(oldMediaId).run();
    }
    imageSrc = uploaded.src;
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `UPDATE shop_products
     SET title = ?1, category = ?2, subtitle = ?3, description = ?4, price_cents = ?5,
         status = ?6, made_to_order = ?7, non_contractual_photo = ?8, image_src = ?9, updated_at = ?10
     WHERE id = ?11`
  )
    .bind(title, category, subtitle, description, priceCents, status, madeToOrder, nonContractual, imageSrc, now, id)
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'shop_product.update',
    entity: 'shop_product',
    entityId: id,
    payload: { title, category, status },
  });

  return redirect(`/admin/boutique?msg=${encodeURIComponent(`Produit « ${title} » mis à jour.`)}`, 303);
};

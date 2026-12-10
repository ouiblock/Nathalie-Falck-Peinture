import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { uploadPortfolioImage } from '@/lib/portfolio-upload';
import { slugify } from '@/lib/schemas';
import { nextShopPosition, type ShopCategory, type ShopStatus } from '@/lib/shop';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals, redirect }) => {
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
    return redirect(`/admin/boutique/new?error=${encodeURIComponent('Le nom du produit est obligatoire.')}`, 303);
  }

  const baseSlug = slugify(title) || `produit-${crypto.randomUUID().slice(0, 6)}`;
  const existing = await env.DB.prepare('SELECT id FROM shop_products WHERE slug = ?1 LIMIT 1')
    .bind(baseSlug)
    .first<{ id: string }>();
  const slug = existing ? `${baseSlug}-${crypto.randomUUID().slice(0, 4)}` : baseSlug;

  const id = `shop-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const position = await nextShopPosition(env.DB);

  let imageSrc = '';
  const imageFile = form.get('image');
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadPortfolioImage(env.DB, env.MEDIA, id, imageFile);
    if ('error' in uploaded) {
      return redirect(`/admin/boutique/new?error=${encodeURIComponent(uploaded.error)}`, 303);
    }
    imageSrc = uploaded.src;
  }

  await env.DB.prepare(
    `INSERT INTO shop_products
     (id, slug, title, category, subtitle, description, price_cents, status, made_to_order, non_contractual_photo, image_src, position, is_demo, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 0, ?13, ?13)`
  )
    .bind(id, slug, title, category, subtitle, description, priceCents, status, madeToOrder, nonContractual, imageSrc, position, now)
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'shop_product.create',
    entity: 'shop_product',
    entityId: id,
    payload: { title, category, status },
  });

  return redirect(`/admin/boutique?msg=${encodeURIComponent(`Produit « ${title} » ajouté à la boutique.`)}`, 303);
};

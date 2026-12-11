import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { recordAdminAudit } from '@/lib/audit';
import { uploadPortfolioImage } from '@/lib/portfolio-upload';
import {
  DEFAULT_PRICING_DATA,
  getPricingPageData,
  parseLinesToItems,
  type PricingCategory,
  type PricingPageData,
} from '@/lib/pricing';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const current = await getPricingPageData(env.DB);

  const countRaw = Number(form.get('category_count') ?? current.categories.length);
  const categoryCount = Number.isFinite(countRaw) && countRaw > 0 ? Math.min(12, Math.floor(countRaw)) : current.categories.length;

  const categories: PricingCategory[] = [];
  for (let i = 0; i < categoryCount; i += 1) {
    const id = String(form.get(`cat_id_${i}`) ?? `cat-${i}`).trim() || `cat-${i}`;
    const title = String(form.get(`cat_title_${i}`) ?? '').trim();
    const subtitle = String(form.get(`cat_subtitle_${i}`) ?? '').trim();
    const itemsRaw = String(form.get(`cat_items_${i}`) ?? '');
    const existingImg =
      String(form.get(`cat_image_existing_${i}`) ?? '').trim() ||
      current.categories[i]?.image_src ||
      DEFAULT_PRICING_DATA.categories[0]?.image_src ||
      '/demo/portfolio/rond-glacier.jpg';

    let imageSrc = existingImg;
    const file = form.get(`cat_image_${i}`);
    if (file instanceof File && file.size > 0) {
      const uploaded = await uploadPortfolioImage(env.DB, env.MEDIA, `tarifs-${id}`, file);
      if ('error' in uploaded) {
        return redirect(`/admin/tarifs?err=${encodeURIComponent(uploaded.error)}`, 303);
      }
      imageSrc = uploaded.src;
    }

    if (!title && !itemsRaw.trim()) continue;
    categories.push({
      id,
      title: title || `Catégorie ${i + 1}`,
      subtitle,
      image_src: imageSrc,
      items: parseLinesToItems(itemsRaw),
    });
  }

  const nextData: PricingPageData = {
    eyebrow: String(form.get('eyebrow') ?? '').trim() || DEFAULT_PRICING_DATA.eyebrow,
    title: String(form.get('title') ?? '').trim() || DEFAULT_PRICING_DATA.title,
    intro: String(form.get('intro') ?? '').trim() || DEFAULT_PRICING_DATA.intro,
    artist_quote: String(form.get('artist_quote') ?? '').trim() || DEFAULT_PRICING_DATA.artist_quote,
    categories: categories.length > 0 ? categories : current.categories,
    options_title: String(form.get('options_title') ?? '').trim() || DEFAULT_PRICING_DATA.options_title,
    options_text: String(form.get('options_text') ?? '').trim(),
    custom_title: String(form.get('custom_title') ?? '').trim() || DEFAULT_PRICING_DATA.custom_title,
    custom_text: String(form.get('custom_text') ?? '').trim(),
    shipping_title: String(form.get('shipping_title') ?? '').trim() || DEFAULT_PRICING_DATA.shipping_title,
    shipping_text: String(form.get('shipping_text') ?? '').trim(),
    closing_text: String(form.get('closing_text') ?? '').trim(),
  };

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT INTO settings (key, value, updated_at) VALUES ('pricing_page_json', ?1, ?2)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  )
    .bind(JSON.stringify(nextData), now)
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'pricing.update',
    entity: 'settings',
    entityId: 'pricing_page_json',
    payload: { categories: nextData.categories.length },
  });

  return redirect(`/admin/tarifs?msg=${encodeURIComponent('Grille tarifaire enregistrée et mise à jour sur /tarifs.')}`, 303);
};

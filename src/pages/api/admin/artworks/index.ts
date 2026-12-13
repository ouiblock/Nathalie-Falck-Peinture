import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { parseOptionalFloat, uploadArtworkImageToR2 } from '@/lib/admin-form';
import { recordAdminAudit } from '@/lib/audit';
import { addArtworkImage, createArtwork } from '@/lib/db';
import { artworkInputSchema, slugify } from '@/lib/schemas';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const title = String(form.get('title') ?? '');
  const rawSlug = String(form.get('slug') ?? '').trim();
  const slug = rawSlug || slugify(title);
  const priceEur = Number(String(form.get('price_eur') ?? '0'));

  const parsed = artworkInputSchema.safeParse({
    title,
    slug,
    year: String(form.get('year') ?? '2026'),
    technique: String(form.get('technique') ?? ''),
    format: String(form.get('format') ?? 'carre'),
    diameter_cm: parseOptionalFloat(form.get('diameter_cm')),
    width_cm: parseOptionalFloat(form.get('width_cm')),
    height_cm: parseOptionalFloat(form.get('height_cm')),
    price_cents: Number.isFinite(priceEur) ? Math.round(priceEur * 100) : -1,
    stock_quantity: Math.max(0, Math.floor(Number(form.get('stock_quantity') ?? 1) || 0)),
    status: String(form.get('status') ?? 'draft'),
    description: String(form.get('description') ?? ''),
  });

  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join(' · ');
    return redirect(`/admin/oeuvres/new?error=${encodeURIComponent(msg)}`, 303);
  }

  let artworkId: string;
  try {
    artworkId = await createArtwork(env.DB, parsed.data);
  } catch (err) {
    const msg = err instanceof Error && err.message.includes('UNIQUE')
      ? 'Ce slug existe déjà. Choisissez un autre slug.'
      : 'Erreur lors de la création de l’œuvre.';
    return redirect(`/admin/oeuvres/new?error=${encodeURIComponent(msg)}`, 303);
  }

  const imageFile = form.get('image');
  if (imageFile instanceof File && imageFile.size > 0) {
    const alt = String(form.get('image_alt') ?? '').trim() || parsed.data.title;
    const uploaded = await uploadArtworkImageToR2(env.MEDIA, artworkId, imageFile);
    if ('key' in uploaded) {
      await addArtworkImage(env.DB, artworkId, uploaded.key, alt);
    }
  }

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'artwork.create',
    entity: 'artwork',
    entityId: artworkId,
    payload: { title: parsed.data.title, status: parsed.data.status },
  });

  return redirect(`/admin/oeuvres/${artworkId}?saved=1`, 303);
};

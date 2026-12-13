import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { parseOptionalFloat } from '@/lib/admin-form';
import { recordAdminAudit } from '@/lib/audit';
import { getArtworkById, updateArtwork } from '@/lib/db';
import { artworkInputSchema, slugify } from '@/lib/schemas';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const existing = await getArtworkById(env.DB, id);
  if (!existing) {
    return redirect('/admin/oeuvres', 303);
  }

  const form = await request.formData();
  const title = String(form.get('title') ?? '');
  const rawSlug = String(form.get('slug') ?? '').trim();
  const priceEur = Number(String(form.get('price_eur') ?? '0'));

  const parsed = artworkInputSchema.safeParse({
    title,
    slug: rawSlug || slugify(title),
    year: String(form.get('year') ?? '2026'),
    technique: String(form.get('technique') ?? ''),
    format: String(form.get('format') ?? 'carre'),
    diameter_cm: parseOptionalFloat(form.get('diameter_cm')),
    width_cm: parseOptionalFloat(form.get('width_cm')),
    height_cm: parseOptionalFloat(form.get('height_cm')),
    price_cents: Number.isFinite(priceEur) ? Math.round(priceEur * 100) : -1,
    stock_quantity: Math.max(0, Math.floor(Number(form.get('stock_quantity') ?? 1) || 0)),
    status: String(form.get('status') ?? existing.status),
    description: String(form.get('description') ?? ''),
  });

  if (!parsed.success) {
    const msg = parsed.error.issues.map((i) => i.message).join(' · ');
    return redirect(`/admin/oeuvres/${id}?error=${encodeURIComponent(msg)}`, 303);
  }

  await updateArtwork(env.DB, id, parsed.data);
  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'artwork.update',
    entity: 'artwork',
    entityId: id,
    payload: { title: parsed.data.title, status: parsed.data.status, price_cents: parsed.data.price_cents },
  });

  return redirect(`/admin/oeuvres/${id}?saved=1`, 303);
};

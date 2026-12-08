import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { uploadArtworkImageToR2 } from '@/lib/admin-form';
import { recordAdminAudit } from '@/lib/audit';
import { addArtworkImage, getArtworkById } from '@/lib/db';

export const POST: APIRoute = async ({ params, request, locals, redirect }) => {
  const id = params.id ?? '';
  const artwork = await getArtworkById(env.DB, id);
  if (!artwork) {
    return redirect('/admin/oeuvres', 303);
  }

  const form = await request.formData();
  const file = form.get('image');
  const alt = String(form.get('alt') ?? '').trim();

  if (!(file instanceof File) || file.size === 0) {
    return redirect(`/admin/oeuvres/${id}?error=${encodeURIComponent('Veuillez sélectionner une image.')}`, 303);
  }
  if (alt.length < 3) {
    return redirect(`/admin/oeuvres/${id}?error=${encodeURIComponent('Texte alternatif obligatoire (3 caractères min).')}`, 303);
  }

  const uploaded = await uploadArtworkImageToR2(env.MEDIA, id, file);
  if ('error' in uploaded) {
    return redirect(`/admin/oeuvres/${id}?error=${encodeURIComponent(uploaded.error)}`, 303);
  }

  const imageId = await addArtworkImage(env.DB, id, uploaded.key, alt);
  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'artwork.image_upload',
    entity: 'artwork_image',
    entityId: imageId,
    payload: { artworkId: id, r2Key: uploaded.key },
  });

  return redirect(`/admin/oeuvres/${id}?saved=1`, 303);
};

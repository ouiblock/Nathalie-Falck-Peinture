import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { callGemini } from '@/lib/agent/gemini';
import { recordAdminAudit } from '@/lib/audit';
import { buildAutoCarouselSeo } from '@/lib/carousel';
import { uploadPortfolioImage } from '@/lib/portfolio-upload';

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const form = await request.formData();
  const title = String(form.get('title') ?? '').trim();
  const caption = String(form.get('caption') ?? '').trim();
  const rawAlt = String(form.get('seo_alt') ?? '').trim();
  const rawSeoTitle = String(form.get('seo_title') ?? '').trim();
  const rawKeywords = String(form.get('seo_keywords') ?? '').trim();
  const useAiSeo = String(form.get('use_ai_seo') ?? '') === '1';
  const file = form.get('image');

  if (!title) {
    return redirect(`/admin/carrousel?err=${encodeURIComponent('Veuillez indiquer un titre pour cette création.')}`, 303);
  }
  if (!(file instanceof File) || file.size <= 0) {
    return redirect(`/admin/carrousel?err=${encodeURIComponent('Veuillez sélectionner ou prendre une photo.')}`, 303);
  }

  const id = `slide-${crypto.randomUUID().slice(0, 10)}`;
  const uploaded = await uploadPortfolioImage(env.DB, env.MEDIA, `carousel-${id}`, file);
  if ('error' in uploaded) {
    return redirect(`/admin/carrousel?err=${encodeURIComponent(uploaded.error)}`, 303);
  }

  // Generate automatic SEO metadata (always populated, optionally refined by Gemini)
  let autoSeo = buildAutoCarouselSeo(title, caption);
  if (useAiSeo && env.GEMINI_API_KEY && (!rawAlt || !rawSeoTitle || !rawKeywords)) {
    try {
      const text = await callGemini({
        apiKey: env.GEMINI_API_KEY,
        model: env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
        systemPrompt: `Tu es expert SEO pour la galerie d'art de Nathalie Falck (artiste peintre à Strasbourg, œuvres originales en relief, pigments minéraux et feuille d'or, collection Gaïa).
Génère des métadonnées SEO naturelles, élégantes et optimisées pour Google Images à partir du titre et de la légende d'une photo du carrousel d'accueil.
Réponds STRICTEMENT en JSON :
{
  "seo_alt": "Texte alternatif descriptif (100 à 180 caractères, mentionnant Nathalie Falck et Strasbourg)",
  "seo_title": "Titre SEO court (50 à 75 caractères)",
  "seo_keywords": "6 à 8 mots-clés séparés par des virgules"
}`,
        messages: [{ role: 'user', text: `Titre : ${title}\nLégende : ${caption || 'Pièce unique en relief'}` }],
        jsonMode: true,
        temperature: 0.4,
        maxOutputTokens: 350,
      });
      const parsed = JSON.parse(text) as Partial<typeof autoSeo>;
      autoSeo = {
        seo_alt: typeof parsed.seo_alt === 'string' && parsed.seo_alt.trim() ? parsed.seo_alt.trim().slice(0, 240) : autoSeo.seo_alt,
        seo_title: typeof parsed.seo_title === 'string' && parsed.seo_title.trim() ? parsed.seo_title.trim().slice(0, 140) : autoSeo.seo_title,
        seo_keywords: typeof parsed.seo_keywords === 'string' && parsed.seo_keywords.trim() ? parsed.seo_keywords.trim().slice(0, 260) : autoSeo.seo_keywords,
      };
    } catch {
      // Fallback cleanly to deterministic buildAutoCarouselSeo
    }
  }

  const maxRow = await env.DB.prepare('SELECT COALESCE(MAX(position), -1) AS max_pos FROM carousel_slides')
    .first<{ max_pos: number }>()
    .catch(() => ({ max_pos: 0 }));
  const nextPos = Number(maxRow?.max_pos ?? -1) + 1;
  const now = new Date().toISOString();

  await env.DB.prepare(
    `INSERT INTO carousel_slides (id, title, caption, image_src, seo_alt, seo_title, seo_keywords, position, published, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 1, ?9, ?9)`
  )
    .bind(
      id,
      title.slice(0, 140),
      caption.slice(0, 180),
      uploaded.src,
      (rawAlt || autoSeo.seo_alt).slice(0, 240),
      (rawSeoTitle || autoSeo.seo_title).slice(0, 140),
      (rawKeywords || autoSeo.seo_keywords).slice(0, 260),
      nextPos,
      now
    )
    .run();

  await recordAdminAudit(env.DB, {
    actor: locals.admin?.email ?? 'admin',
    action: 'carousel.create',
    entity: 'carousel_slide',
    entityId: id,
    payload: { title, src: uploaded.src },
  });

  return redirect(`/admin/carrousel?msg=${encodeURIComponent(`Photo « ${title} » ajoutée au carrousel avec ses métadonnées SEO.`)}`, 303);
};

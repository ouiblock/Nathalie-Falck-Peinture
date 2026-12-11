import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { callGemini } from '@/lib/agent/gemini';
import { recordAdminAudit } from '@/lib/audit';
import { DEFAULT_PRICING_DATA, type PricingPageData } from '@/lib/pricing';

const aiSchema = z.object({
  prompt: z.string().trim().min(3, 'Indiquez vos modifications ou collez votre nouvelle grille.').max(6000),
  currentData: z.record(z.string(), z.unknown()).optional(),
});

export const POST: APIRoute = async ({ request, locals }) => {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Requête invalide.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const parsed = aiSchema.safeParse(raw);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? 'Entrée invalide.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  if (!env.GEMINI_API_KEY) {
    return new Response(JSON.stringify({ error: 'GEMINI_API_KEY non configurée.' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  const currentData = (parsed.data.currentData ?? DEFAULT_PRICING_DATA) as Partial<PricingPageData>;

  const systemPrompt = `Tu es l'assistant éditorial de l'atelier de Nathalie Falck (artiste peintre à Strasbourg, toiles vibratoires Gaïa en relief, pigments minéraux et feuille d'or).
Ta mission : remanier, corriger l'orthographe et structurer proprement la grille tarifaire de Nathalie à partir de sa demande (ou d'un texte brut collé par ses soins), tout en conservant fidèlement ses prix, ses formats, son univers et sa voix authentique.

Règles strictes :
- Aucun emoji dans les textes générés (style galerie d'art sobre, élégant et chaleureux).
- Corrige la typographie française (espaces insécables avant €, %, ×, Ø, guillemets « »).
- Conserve EXACTEMENT les valeurs image_src existantes pour chaque catégorie correspondante (ne les invente jamais).
- Respecte scrupuleusement tous les chiffres et montants demandés par l'artiste.
- Réponds STRICTEMENT en JSON valide respectant ce schéma :
{
  "eyebrow": "Sous-titre court en haut de page (ex: Grille tarifaire régulière · Fin 2026)",
  "title": "Titre principal de la page tarifs",
  "intro": "Introduction chaleureuse en 1 à 2 phrases",
  "artist_quote": "Citation manifeste de Nathalie Falck mise en exergue avec sa signature",
  "categories": [
    {
      "id": "slug-court",
      "title": "Nom de la catégorie",
      "subtitle": "Courte description sobre de cette série",
      "image_src": "conserver l'image_src existante de la catégorie",
      "items": [
        { "label": "Format ou pièce", "price": "Prix formaté (ex: 495 €)" }
      ]
    }
  ],
  "options_title": "Titre bloc options",
  "options_text": "Liste à puces (• ...) des options et suppléments spéciaux",
  "custom_title": "Titre bloc commandes personnalisées",
  "custom_text": "Délais, règlement, suppléments sur mesure",
  "shipping_title": "Titre bloc livraison",
  "shipping_text": "Frais d'envoi et préparation",
  "closing_text": "Invitation chaleureuse de conclusion"
}`;

  const userMessage = `Grille tarifaire actuelle (JSON) :
${JSON.stringify(currentData, null, 2)}

Demande de Nathalie :
${parsed.data.prompt}`;

  try {
    const text = await callGemini({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
      systemPrompt,
      messages: [{ role: 'user', text: userMessage }],
      jsonMode: true,
      temperature: 0.35,
      maxOutputTokens: 2048,
    });

    const rewritten = JSON.parse(text) as Partial<PricingPageData>;
    const existingCats = Array.isArray(currentData.categories) ? currentData.categories : DEFAULT_PRICING_DATA.categories;

    const mergedCategories = Array.isArray(rewritten.categories) && rewritten.categories.length > 0
      ? rewritten.categories.map((cat, idx) => {
          const fallbackImg =
            existingCats.find((c) => c.id === cat.id)?.image_src ??
            existingCats[idx]?.image_src ??
            DEFAULT_PRICING_DATA.categories[0]?.image_src ??
            '/demo/portfolio/rond-glacier.jpg';
          return {
            id: typeof cat.id === 'string' && cat.id.trim() ? cat.id.trim() : `cat-${idx}`,
            title: typeof cat.title === 'string' ? cat.title.trim() : `Catégorie ${idx + 1}`,
            subtitle: typeof cat.subtitle === 'string' ? cat.subtitle.trim() : '',
            image_src:
              typeof cat.image_src === 'string' && (cat.image_src.startsWith('/') || cat.image_src.startsWith('http'))
                ? cat.image_src.trim()
                : fallbackImg,
            items: Array.isArray(cat.items)
              ? cat.items
                  .filter((i) => i && typeof i.label === 'string')
                  .map((i) => ({ label: String(i.label).trim(), price: String(i.price ?? '').trim() }))
              : [],
          };
        })
      : existingCats;

    const data: PricingPageData = {
      eyebrow: typeof rewritten.eyebrow === 'string' && rewritten.eyebrow.trim() ? rewritten.eyebrow.trim() : (currentData.eyebrow ?? DEFAULT_PRICING_DATA.eyebrow),
      title: typeof rewritten.title === 'string' && rewritten.title.trim() ? rewritten.title.trim() : (currentData.title ?? DEFAULT_PRICING_DATA.title),
      intro: typeof rewritten.intro === 'string' && rewritten.intro.trim() ? rewritten.intro.trim() : (currentData.intro ?? DEFAULT_PRICING_DATA.intro),
      artist_quote: typeof rewritten.artist_quote === 'string' && rewritten.artist_quote.trim() ? rewritten.artist_quote.trim() : (currentData.artist_quote ?? DEFAULT_PRICING_DATA.artist_quote),
      categories: mergedCategories,
      options_title: typeof rewritten.options_title === 'string' && rewritten.options_title.trim() ? rewritten.options_title.trim() : (currentData.options_title ?? DEFAULT_PRICING_DATA.options_title),
      options_text: typeof rewritten.options_text === 'string' ? rewritten.options_text.trim() : (currentData.options_text ?? DEFAULT_PRICING_DATA.options_text),
      custom_title: typeof rewritten.custom_title === 'string' && rewritten.custom_title.trim() ? rewritten.custom_title.trim() : (currentData.custom_title ?? DEFAULT_PRICING_DATA.custom_title),
      custom_text: typeof rewritten.custom_text === 'string' ? rewritten.custom_text.trim() : (currentData.custom_text ?? DEFAULT_PRICING_DATA.custom_text),
      shipping_title: typeof rewritten.shipping_title === 'string' && rewritten.shipping_title.trim() ? rewritten.shipping_title.trim() : (currentData.shipping_title ?? DEFAULT_PRICING_DATA.shipping_title),
      shipping_text: typeof rewritten.shipping_text === 'string' ? rewritten.shipping_text.trim() : (currentData.shipping_text ?? DEFAULT_PRICING_DATA.shipping_text),
      closing_text: typeof rewritten.closing_text === 'string' ? rewritten.closing_text.trim() : (currentData.closing_text ?? DEFAULT_PRICING_DATA.closing_text),
    };

    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: 'pricing.ai_rewrite',
      entity: 'settings',
      entityId: 'pricing_page_json',
      payload: { promptLength: parsed.data.prompt.length },
    });

    return new Response(JSON.stringify({ ok: true, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur Gemini';
    return new Response(JSON.stringify({ error: `Erreur assistant : ${msg}` }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
};

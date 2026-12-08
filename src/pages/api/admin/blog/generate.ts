import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { callGemini } from '@/lib/agent/gemini';
import { slugify } from '@/lib/schemas';

const genSchema = z.object({
  topic: z.string().trim().min(3, 'Indiquez un sujet d’article.').max(600),
});

export const POST: APIRoute = async ({ request }) => {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Requête invalide.' }), { status: 400 });
  }
  const parsed = genSchema.safeParse(raw);
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: parsed.error.issues[0]?.message ?? 'Sujet invalide.' }), {
      status: 400,
    });
  }
  if (!env.GEMINI_API_KEY) {
    return new Response(JSON.stringify({ error: 'GEMINI_API_KEY non configurée.' }), { status: 503 });
  }

  const systemPrompt = `Tu rédiges des articles de journal d'atelier pour Nathalie Falck, artiste peintre à Strasbourg (œuvres en relief, pigments, feuille d'or, cercles).
Ton sobre, littéraire, humain, zéro cliché IA. Optimisé pour le référencement naturel (SEO).
Réponds STRICTEMENT en JSON :
{
  "title": "Titre éditorial soigné (50-65 caractères)",
  "excerpt": "Chapô engageant en 1 à 2 phrases.",
  "content": "Article structuré en paragraphes clairs (350 à 550 mots, sans Markdown complexe, paragraphes séparés par une ligne vide).",
  "seo_title": "Titre SEO <= 60 caractères | Nathalie Falck",
  "seo_description": "Meta description <= 155 caractères donnant envie de lire."
}`;

  try {
    const rawText = await callGemini({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL ?? 'gemini-2.5-flash-lite',
      systemPrompt,
      messages: [{ role: 'user', text: parsed.data.topic }],
      jsonMode: true,
      temperature: 0.6,
      maxOutputTokens: 1200,
    });
    const data = JSON.parse(rawText) as Record<string, unknown>;
    if (typeof data.title === 'string') {
      data.slug = slugify(data.title);
    }
    return new Response(JSON.stringify({ ok: true, data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur Gemini';
    return new Response(JSON.stringify({ error: msg }), { status: 502 });
  }
};

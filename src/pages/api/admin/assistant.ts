import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { z } from 'zod';
import { callGemini } from '@/lib/agent/gemini';
import { recordAdminAudit } from '@/lib/audit';
import { slugify } from '@/lib/schemas';

const assistantSchema = z.object({
  mode: z.enum(['artwork', 'faq']),
  prompt: z.string().trim().min(3, 'Décrivez votre besoin en quelques mots.').max(1500),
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

  const parsed = assistantSchema.safeParse(raw);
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

  const { mode, prompt } = parsed.data;
  const systemPrompt =
    mode === 'artwork'
      ? `Tu es l'assistant personnel de Nathalie Falck (artiste peintre à Strasbourg, œuvres originales en relief, pigments et feuille d'or).
À partir de sa description libre, génère une fiche œuvre complète et une estimation de prix cohérente avec le marché de l'art contemporain français pour une pièce unique d'atelier (entre 900 € et 4 800 € selon la taille et le travail de dorure).
Réponds STRICTEMENT en JSON :
{
  "title": "Titre poétique sobre",
  "technique": "Techniques mixtes, pâte de relief...",
  "format": "rond" | "carre" | "rect",
  "diameter_cm": number | null,
  "width_cm": number | null,
  "height_cm": number | null,
  "suggested_price_eur": number,
  "pricing_rationale": "Explication concise en 1 phrase du positionnement tarifaire.",
  "description": "Description galerie sobre, sensorielle, 2 à 3 phrases sans jargon IA.",
  "image_alt": "Texte alternatif descriptif pour l'accessibilité."
}`
      : `Tu es l'assistant personnel de Nathalie Falck (artiste peintre à Strasbourg).
À partir de sa demande, rédige une question-réponse claire, chaleureuse et rassurante pour la FAQ du site.
Rappel : délai sur-mesure 3 à 7 mois, règlement 100 % à la commande (virement ou PayPal), pièces uniques signées avec certificat.
Réponds STRICTEMENT en JSON :
{
  "question": "Question naturelle d'un visiteur ?",
  "answer": "Réponse claire et concise en 2 à 3 phrases."
}`;

  try {
    const text = await callGemini({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
      systemPrompt,
      messages: [{ role: 'user', text: prompt }],
      jsonMode: true,
      temperature: 0.5,
      maxOutputTokens: 600,
    });

    const data = JSON.parse(text) as Record<string, unknown>;
    if (mode === 'artwork' && typeof data.title === 'string') {
      data.slug = slugify(data.title);
    }

    await recordAdminAudit(env.DB, {
      actor: locals.admin?.email ?? 'admin',
      action: `assistant.${mode}`,
      entity: 'assistant',
      entityId: mode,
      payload: { promptLength: prompt.length },
    });

    return new Response(JSON.stringify({ ok: true, mode, data }), {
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

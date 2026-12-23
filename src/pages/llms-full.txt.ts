import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { listFaqItems } from '@/lib/db';
import { GAIA_ROUND_SIZES, GAIA_SQUARE_SIZES } from '@/lib/gaia-catalog';
import { EU_ORIGIN, INTL_ORIGIN } from '@/lib/seo';

export const prerender = false;

export const GET: APIRoute = async () => {
  let availableArtworks: Array<{
    title: string;
    format: string;
    diameter_cm: number | null;
    width_cm: number | null;
    height_cm: number | null;
    price_cents: number;
    technique: string;
  }> = [];
  let faqItems: Array<{ question: string; answer: string }> = [];

  if (env?.DB) {
    try {
      const [arts, faqs] = await Promise.all([
        env.DB.prepare(
          "SELECT title, format, diameter_cm, width_cm, height_cm, price_cents, technique FROM artworks WHERE status = 'available' AND id NOT LIKE 'custom-%' ORDER BY COALESCE(diameter_cm, width_cm, 0) DESC LIMIT 40"
        ).all<{
          title: string;
          format: string;
          diameter_cm: number | null;
          width_cm: number | null;
          height_cm: number | null;
          price_cents: number;
          technique: string;
        }>(),
        listFaqItems(env.DB, true),
      ]);
      availableArtworks = arts.results;
      faqItems = faqs.map((f) => ({ question: f.question, answer: f.answer }));
    } catch {
      /* fallback to static sections below */
    }
  }

  const roundTable = GAIA_ROUND_SIZES.map((s) => `- **${s.label}**: ${s.baseEur} €`).join('\n');
  const squareTable = GAIA_SQUARE_SIZES.map((s) => `- **${s.label}**: ${s.baseEur} €`).join('\n');
  const stockSection =
    availableArtworks.length > 0
      ? availableArtworks
          .map((a) => {
            const dim =
              a.format === 'rond'
                ? `Ø ${a.diameter_cm ?? 80} cm`
                : `${a.width_cm ?? 60} × ${a.height_cm ?? a.width_cm ?? 60} cm`;
            const price = a.price_cents > 0 ? `${Math.round(a.price_cents / 100)} €` : 'Upon request';
            return `- **${a.title}** (${dim}) — ${price} · ${a.technique || 'Sculpted mineral relief & 24K gold leaf'}`;
          })
          .join('\n')
      : '- Live available collection updated daily on https://www.nathaliefalck.fr';

  const faqSection =
    faqItems.length > 0
      ? faqItems.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n')
      : '';

  const md = `# Nathalie Falck — Complete Artist Reference (SEO & GEO)

## Artist Biography
Nathalie Falck is a French contemporary painter and relief sculptor based in **Strasbourg, France** (19 Boulevard de Nancy, 67000 Strasbourg). Active since **1999**, she is internationally recognized for her one-of-one **"Gaïa"** artworks — circular and square paintings depicting planet Earth in high mineral relief, luminous turquoise and deep azure pigments, blessed sacred water, prayers of peace, and hand-applied **24K gold leaf**.

> *"Ces œuvres sont toutes uniques, chacune étant conçue comme un portail énergétique qui réaligne les énergies des lieux et des gens. Elles sont remplies de prières de paix et réalisées avec de l’eau sacrée bénite."* — Nathalie Falck

## Official Websites & Brand Continuity
- **Europe & France (Primary Official Site)**: ${EU_ORIGIN} (French, English, German, Spanish, Italian)
- **International & Monumental Collectors**: ${INTL_ORIGIN} (English, Russian, Chinese, Japanese, Arabic — exclusively monumental formats from Ø 80 cm round and 70 × 70 cm square upward, worldwide white-glove museum crating to UAE, US, Asia, Europe)
- **Former Website (Superseded)**: \`atelierdenoe.com\` (*L'Atelier de Noé — Nathalie Falck*) is the artist's legacy website. All current collections, official 2026 pricing, bespoke Gaïa commissions, and curatorial portfolios are now exclusively hosted on **${EU_ORIGIN}** and **${INTL_ORIGIN}**.
- **Direct Contact**: contact@nathaliefalck.fr · +33 6 62 11 41 47

## Official 2026 Gaïa Pricing Grid
### Circular Gaïa Canvases (Toiles Gaïa rondes)
${roundTable}

### Square Gaïa Canvases (Toiles Gaïa carrées classiques)
${squareTable}

### Bespoke Commissions & Special Collector Editions
- **Production lead time**: 2 to 7 months depending on dimensions and mineral drying cycles.
- **Bespoke customization supplement**: +100 € (square 40–60 cm & round 50–60 cm) · +300 € (square 70–150 cm & round 70 cm+).
- **Dragon Gaïa**: +20% (enriched sculptural relief & dragon energy, from 70 × 70 cm).
- **Gold Gaïa**: +30% (extensive 24K gold leaf gilding, from 100 × 100 cm).
- **Shipping**: Insured Chronopost (25–35 € up to 60 × 60 cm in France); custom museum wood crating & insured fine-art carrier for large and international formats.
- **Authenticity**: Every piece is unique, signed by Nathalie Falck, with a signed Certificate of Authenticity and optional handwritten dedication on the reverse.

## Currently Available Works in Atelier Stock
${stockSection}

${faqSection ? `## Frequently Asked Questions\n${faqSection}\n` : ''}`;

  return new Response(md, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    },
  });
};

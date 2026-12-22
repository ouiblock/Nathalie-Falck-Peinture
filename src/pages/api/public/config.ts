import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { listCarouselSlides } from '@/lib/carousel';
import { getSettingsMap, listFaqItems } from '@/lib/db';
import { DEFAULT_ROUND_DIAMETERS_CSV, DEFAULT_SQUARE_SIZES_CSV } from '@/lib/gaia-catalog';

interface RawArtwork {
  id: string;
  slug: string;
  title: string;
  year: string;
  technique: string;
  width_cm: number | null;
  height_cm: number | null;
  diameter_cm: number | null;
  format: 'rond' | 'carre' | 'rect';
  price_cents: number;
  status: string;
  description: string;
}

interface RawImage {
  artwork_id: string;
  r2_key: string;
  alt: string;
  position: number;
}

export const GET: APIRoute = async () => {
  const [faq, settings, artworksRes, imagesRes, carouselSlides] = await Promise.all([
    listFaqItems(env.DB, true),
    getSettingsMap(env.DB),
    env.DB.prepare(
      `SELECT id, slug, title, year, technique, width_cm, height_cm, diameter_cm, format, price_cents, status, description
       FROM artworks
       WHERE status IN ('available', 'reserved', 'sold') AND id NOT LIKE 'custom-%'
       ORDER BY
         CASE WHEN id NOT LIKE 'stock-%' AND id NOT LIKE 'gaia-%' THEN 0 ELSE 1 END ASC,
         CASE WHEN id LIKE 'gaia-rond-%' THEN 0 WHEN id LIKE 'gaia-carre-%' THEN 1 ELSE 2 END ASC,
         COALESCE(diameter_cm, width_cm, 0) ASC,
         created_at DESC`
    ).all<RawArtwork>(),
    env.DB.prepare(
      'SELECT artwork_id, r2_key, alt, position FROM artwork_images ORDER BY position ASC, created_at ASC'
    ).all<RawImage>(),
    listCarouselSlides(env.DB, { onlyPublished: true }),
  ]);

  const imagesByArtwork = new Map<string, Array<{ src: string; alt: string }>>();
  for (const img of imagesRes.results) {
    const src = img.r2_key.startsWith('/') || img.r2_key.startsWith('http') ? img.r2_key : `/media/${img.r2_key}`;
    const arr = imagesByArtwork.get(img.artwork_id) ?? [];
    arr.push({ src, alt: img.alt });
    imagesByArtwork.set(img.artwork_id, arr);
  }

  const artworks = artworksRes.results.map((art) => {
    const uploaded = imagesByArtwork.get(art.id) ?? [];
    const fallbackSrc =
      art.format === 'rond' ? '/demo/configurator/rond-2.png?v=2' : '/demo/configurator/carre-1.png';
    return {
      id: art.id,
      slug: art.slug,
      title: art.title,
      year: art.year,
      technique: art.technique,
      format: art.format,
      width_cm: art.width_cm,
      height_cm: art.height_cm,
      diameter_cm: art.diameter_cm,
      price_cents: art.price_cents,
      status: art.status,
      description: art.description,
      images: uploaded.length > 0 ? uploaded : [{ src: fallbackSrc, alt: art.title }],
    };
  });

  const roundDiameters = (settings.custom_round_diameters ?? DEFAULT_ROUND_DIAMETERS_CSV)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const squareSizes = (settings.custom_square_sizes ?? DEFAULT_SQUARE_SIZES_CSV)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return new Response(
    JSON.stringify({
      faq: faq.map((item) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        icon: item.icon || 'spark',
        featured: item.featured === 1,
      })),
      artworks,
      carouselSlides: carouselSlides.map((s) => ({
        id: s.id,
        title: s.title,
        caption: s.caption,
        image_src: s.image_src,
        video_src: s.video_src,
        media_type: s.media_type,
        seo_alt: s.seo_alt,
        seo_title: s.seo_title,
        seo_keywords: s.seo_keywords,
      })),
      custom: {
        roundDiameters,
        squareSizes,
      },
      paypalHandle: settings.paypal_handle ?? '',
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
    }
  );
};

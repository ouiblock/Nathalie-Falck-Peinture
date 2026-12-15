export interface CarouselSlideRow {
  id: string;
  title: string;
  caption: string;
  image_src: string;
  seo_alt: string;
  seo_title: string;
  seo_keywords: string;
  position: number;
  published: number;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_CAROUSEL_SLIDES: Array<Pick<CarouselSlideRow, 'id' | 'title' | 'caption' | 'image_src' | 'seo_alt' | 'seo_title' | 'seo_keywords'>> = [
  {
    id: 'slide-1',
    title: 'Gaïa Glacier & Feuille d’Or',
    caption: 'Format rond · Relief minéral & pigments turquoise',
    image_src: '/demo/portfolio/rond-glacier.jpg',
    seo_alt: 'Œuvre originale ronde Gaïa Glacier en relief minéral bleu turquoise et feuille d’or par Nathalie Falck, artiste peintre à Strasbourg',
    seo_title: 'Gaïa Glacier & Feuille d’Or — Peinture originale en relief · Nathalie Falck',
    seo_keywords: 'peinture en relief, toile ronde, feuille d’or, Gaïa, Nathalie Falck, Strasbourg',
  },
  {
    id: 'slide-2',
    title: 'Halo Céleste à l’Atelier',
    caption: 'Format carré · Pigments profonds & lumière dorée',
    image_src: '/demo/portfolio/halo-chevalet.jpg',
    seo_alt: 'Toile carrée originale Halo Céleste présentée sur chevalet dans l’atelier de Nathalie Falck à Strasbourg, pigments bleus et or',
    seo_title: 'Halo Céleste — Tableau original sur toile · Nathalie Falck',
    seo_keywords: 'tableau contemporain bleu or, toile carrée halo, peinture vibratoire Gaïa, Nathalie Falck',
  },
  {
    id: 'slide-3',
    title: 'Harmonie Dorée',
    caption: 'Grand format rond · Présence architecturale',
    image_src: '/demo/portfolio/rond-piano.jpg',
    seo_alt: 'Œuvre circulaire originale Harmonie Dorée en relief bleu et feuille d’or exposée dans un salon contemporain par Nathalie Falck',
    seo_title: 'Harmonie Dorée — Œuvre circulaire originale · Nathalie Falck',
    seo_keywords: 'toile ronde grand format, feuille d’or, pièce unique, art contemporain Strasbourg',
  },
  {
    id: 'slide-4',
    title: 'Origine en Galerie',
    caption: 'Format carré · Terres ocre-or & océans turquoise',
    image_src: '/demo/portfolio/carre-galerie.jpg',
    seo_alt: 'Peinture contemporaine en relief Origine représentant la planète Gaïa en pigments minéraux et dorure par Nathalie Falck',
    seo_title: 'Origine en Galerie — Tableau contemporain en relief · Nathalie Falck',
    seo_keywords: 'peinture planète terre relief, feuille d’or, tableau carré galerie, Nathalie Falck',
  },
  {
    id: 'slide-5',
    title: 'Souffle d’Hiver',
    caption: 'Format rond · Glacis polaires & éclats d’or',
    image_src: '/demo/portfolio/rond-hiver.jpg',
    seo_alt: 'Toile circulaire originale Souffle d’Hiver aux nuances glacées et dorées réalisée à la main par Nathalie Falck',
    seo_title: 'Souffle d’Hiver — Toile circulaire originale · Nathalie Falck',
    seo_keywords: 'toile ronde contemporaine, peinture glacis bleu, relief minéral, Nathalie Falck',
  },
  {
    id: 'slide-6',
    title: 'Matière & Lumière d’Or',
    caption: 'Détail matière · Reliefs sculptés et craquelures minérales',
    image_src: '/demo/portfolio/macro-relief.jpg',
    seo_alt: 'Détail macro des reliefs minéraux sculptés, pigments turquoise et feuille d’or sur une création originale de Nathalie Falck',
    seo_title: 'Matière & Lumière d’Or — Détail matière · Nathalie Falck',
    seo_keywords: 'détail peinture relief, texture minérale, feuille d’or, artiste peintre Strasbourg',
  },
];

/**
 * Generates clean, gallery-grade automatic SEO metadata when the artist uploads a photo
 * without manually filling SEO fields.
 */
export function buildAutoCarouselSeo(title: string, caption: string): {
  seo_alt: string;
  seo_title: string;
  seo_keywords: string;
} {
  const cleanTitle = title.trim() || 'Création originale Gaïa';
  const cleanCaption = caption.trim();
  const detailPart = cleanCaption ? ` (${cleanCaption})` : '';
  const seo_alt = `Œuvre originale en relief « ${cleanTitle} »${detailPart}, pigments minéraux et feuille d’or par Nathalie Falck, artiste peintre à Strasbourg`;
  const seo_title = `${cleanTitle} — Peinture originale en relief · Atelier Nathalie Falck`;
  const baseKeywords = [
    cleanTitle.toLowerCase(),
    'Nathalie Falck',
    'peinture en relief',
    'toile vibratoire Gaïa',
    'pièce unique',
    'feuille d’or',
    'artiste peintre Strasbourg',
  ];
  if (cleanCaption) {
    baseKeywords.splice(1, 0, cleanCaption.toLowerCase());
  }
  return {
    seo_alt: seo_alt.slice(0, 240),
    seo_title: seo_title.slice(0, 140),
    seo_keywords: Array.from(new Set(baseKeywords)).join(', ').slice(0, 260),
  };
}

export async function listCarouselSlides(
  db: D1Database,
  options?: { onlyPublished?: boolean }
): Promise<CarouselSlideRow[]> {
  try {
    const sql = options?.onlyPublished
      ? 'SELECT * FROM carousel_slides WHERE published = 1 ORDER BY position ASC, created_at DESC'
      : 'SELECT * FROM carousel_slides ORDER BY position ASC, created_at DESC';
    const { results } = await db.prepare(sql).all<CarouselSlideRow>();
    return results ?? [];
  } catch {
    return [];
  }
}

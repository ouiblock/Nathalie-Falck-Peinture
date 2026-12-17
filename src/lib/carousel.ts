export interface CarouselSlideRow {
  id: string;
  title: string;
  caption: string;
  image_src: string;
  video_src: string | null;
  media_type: 'image' | 'video';
  seo_alt: string;
  seo_title: string;
  seo_keywords: string;
  position: number;
  published: number;
  created_at: string;
  updated_at: string;
}

export const DEFAULT_CAROUSEL_SLIDES: Array<
  Pick<
    CarouselSlideRow,
    'id' | 'title' | 'caption' | 'image_src' | 'video_src' | 'media_type' | 'seo_alt' | 'seo_title' | 'seo_keywords'
  >
> = [
  {
    id: 'slide-1',
    title: 'Gaïa Glacier & Feuille d’Or',
    caption: 'Format rond · Relief minéral & pigments turquoise',
    image_src: '/demo/portfolio/rond-glacier.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Œuvre originale ronde Gaïa Glacier en relief minéral bleu turquoise et feuille d’or par Nathalie Falck, artiste peintre à Strasbourg',
    seo_title: 'Gaïa Glacier & Feuille d’Or — Peinture originale en relief · Nathalie Falck',
    seo_keywords: 'peinture en relief, toile ronde, feuille d’or, Gaïa, Nathalie Falck, Strasbourg',
  },
  {
    id: 'slide-2',
    title: 'Halo Céleste à l’Atelier',
    caption: 'Format carré · Pigments profonds & lumière dorée',
    image_src: '/demo/portfolio/halo-chevalet.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Toile carrée originale Halo Céleste présentée sur chevalet dans l’atelier de Nathalie Falck à Strasbourg, pigments bleus et or',
    seo_title: 'Halo Céleste — Tableau original sur toile · Nathalie Falck',
    seo_keywords: 'tableau contemporain bleu or, toile carrée halo, peinture vibratoire Gaïa, Nathalie Falck',
  },
  {
    id: 'slide-3',
    title: 'Harmonie Dorée',
    caption: 'Grand format rond · Présence architecturale',
    image_src: '/demo/portfolio/rond-piano.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Œuvre circulaire originale Harmonie Dorée en relief bleu et feuille d’or exposée dans un salon contemporain par Nathalie Falck',
    seo_title: 'Harmonie Dorée — Œuvre circulaire originale · Nathalie Falck',
    seo_keywords: 'toile ronde grand format, feuille d’or, pièce unique, art contemporain Strasbourg',
  },
  {
    id: 'video-live-4',
    title: 'L’Épreuve du Feu',
    caption: 'Live performance · Création par la flamme sur toile Gaïa',
    image_src: '/videos/live-performance-4-poster.jpg',
    video_src: '/videos/live-performance-4.mp4',
    media_type: 'video',
    seo_alt: 'Live performance de Nathalie Falck autour d’une toile ronde Gaïa entourée de flammes dans son atelier à Strasbourg',
    seo_title: 'L’Épreuve du Feu — Live performance · Nathalie Falck',
    seo_keywords: 'live performance feu peinture, Nathalie Falck, toile Gaïa, art contemporain Strasbourg, création en direct',
  },
  {
    id: 'slide-4',
    title: 'Origine en Galerie',
    caption: 'Format carré · Terres ocre-or & océans turquoise',
    image_src: '/demo/portfolio/carre-galerie.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Peinture contemporaine en relief Origine représentant la planète Gaïa en pigments minéraux et dorure par Nathalie Falck',
    seo_title: 'Origine en Galerie — Tableau contemporain en relief · Nathalie Falck',
    seo_keywords: 'peinture planète terre relief, feuille d’or, tableau carré galerie, Nathalie Falck',
  },
  {
    id: 'slide-5',
    title: 'Souffle d’Hiver',
    caption: 'Format rond · Glacis polaires & éclats d’or',
    image_src: '/demo/portfolio/rond-hiver.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Toile circulaire originale Souffle d’Hiver aux nuances glacées et dorées réalisée à la main par Nathalie Falck',
    seo_title: 'Souffle d’Hiver — Toile circulaire originale · Nathalie Falck',
    seo_keywords: 'toile ronde contemporaine, peinture glacis bleu, relief minéral, Nathalie Falck',
  },
  {
    id: 'slide-6',
    title: 'Matière & Lumière d’Or',
    caption: 'Détail matière · Reliefs sculptés et craquelures minérales',
    image_src: '/demo/portfolio/macro-relief.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Détail macro des reliefs minéraux sculptés, pigments turquoise et feuille d’or sur une création originale de Nathalie Falck',
    seo_title: 'Matière & Lumière d’Or — Détail matière · Nathalie Falck',
    seo_keywords: 'détail peinture relief, texture minérale, feuille d’or, artiste peintre Strasbourg',
  },
  {
    id: 'video-live-2',
    title: 'Le Geste à l’Atelier',
    caption: 'Live performance · Nathalie Falck en création sur toile ronde',
    image_src: '/videos/live-performance-2-poster.jpg',
    video_src: '/videos/live-performance-2.mp4',
    media_type: 'video',
    seo_alt: 'Nathalie Falck filmée en live performance dans son atelier à Strasbourg, sculptant et peignant en direct une grande toile circulaire Gaïa',
    seo_title: 'Le Geste à l’Atelier — Live performance · Nathalie Falck',
    seo_keywords: 'Nathalie Falck live performance, artiste peintre au travail, création toile ronde Gaïa, atelier Strasbourg',
  },
  {
    id: 'slide-7',
    title: 'Horizon Vertical',
    caption: 'Format carré · Relief minéral & présence architecturale',
    image_src: '/demo/portfolio/carre-escalier.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Tableau carré original Horizon Vertical en relief bleu et feuille d’or installé dans un intérieur contemporain par Nathalie Falck',
    seo_title: 'Horizon Vertical — Tableau contemporain en relief · Nathalie Falck',
    seo_keywords: 'tableau carré contemporain, peinture relief bleu or, Nathalie Falck, Strasbourg',
  },
  {
    id: 'slide-8',
    title: 'Continents d’Or',
    caption: 'Détail matière · Feuille d’or & reliefs sculptés',
    image_src: '/demo/portfolio/detail-europe.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Détail des continents sculptés en relief et dorés à la feuille d’or sur une toile Gaïa de Nathalie Falck',
    seo_title: 'Continents d’Or — Détail matière en relief · Nathalie Falck',
    seo_keywords: 'détail feuille d’or, continents relief, peinture Gaïa, Nathalie Falck',
  },
  {
    id: 'slide-9',
    title: 'Abysses Turquoise',
    caption: 'Détail macro · Glacis océaniques & pigments minéraux',
    image_src: '/demo/portfolio/macro-ocean.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Vue macro des glacis turquoise, pigments profonds et textures organiques d’une création originale de Nathalie Falck',
    seo_title: 'Abysses Turquoise — Détail macro · Nathalie Falck',
    seo_keywords: 'pigments turquoise, glacis peinture relief, art contemporain Strasbourg, Nathalie Falck',
  },
  {
    id: 'video-live-3',
    title: 'Naissance des Océans',
    caption: 'Live performance · Fusion des pigments bleus & émeraude',
    image_src: '/videos/live-performance-3-poster.jpg',
    video_src: '/videos/live-performance-3.mp4',
    media_type: 'video',
    seo_alt: 'Nathalie Falck en live performance travaillant les pigments bleus et émeraude sur une grande toile ronde Gaïa en relief',
    seo_title: 'Naissance des Océans — Live performance · Nathalie Falck',
    seo_keywords: 'live performance peinture, pigments bleus émeraude, toile ronde Gaïa, Nathalie Falck',
  },
  {
    id: 'slide-10',
    title: 'Trilogie Planétaire',
    caption: 'Triptyque carré · Trois regards sur la Terre',
    image_src: '/demo/oeuvre-triptyque.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Triptyque de trois toiles carrées Gaïa en relief bleu et or signé Nathalie Falck',
    seo_title: 'Trilogie Planétaire — Triptyque original · Nathalie Falck',
    seo_keywords: 'triptyque peinture relief, toiles carrées Gaïa, art contemporain, Nathalie Falck',
  },
  {
    id: 'slide-11',
    title: 'Constellation Nocturne',
    caption: 'Format carré · Halo lumineux & bleu profond',
    image_src: '/demo/oeuvre-constellation.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Toile carrée Constellation Nocturne au halo lumineux bleu profond réalisée à la main par Nathalie Falck',
    seo_title: 'Constellation Nocturne — Toile originale · Nathalie Falck',
    seo_keywords: 'toile halo lumineux, bleu profond, peinture contemporaine, Nathalie Falck',
  },
  {
    id: 'slide-12',
    title: 'Éclat Minéral',
    caption: 'Détail matière · Dorure & matière sculptée',
    image_src: '/demo/detail-relief-or.jpg',
    video_src: null,
    media_type: 'image',
    seo_alt: 'Gros plan sur la dorure et la matière minérale sculptée à la main par Nathalie Falck à Strasbourg',
    seo_title: 'Éclat Minéral — Détail dorure & relief · Nathalie Falck',
    seo_keywords: 'feuille d’or peinture, relief minéral, atelier Nathalie Falck, Strasbourg',
  },
  {
    id: 'video-live-1',
    title: 'Alchimie de la Matière',
    caption: 'Live performance · Pigments, eau sacrée & éclats d’or',
    image_src: '/videos/live-performance-1-poster.jpg',
    video_src: '/videos/live-performance-1.mp4',
    media_type: 'video',
    seo_alt: 'Live performance de Nathalie Falck : fusion des pigments turquoise, bleu profond et éclats dorés sur toile ronde Gaïa en relief',
    seo_title: 'Alchimie de la Matière — Live performance · Atelier Nathalie Falck',
    seo_keywords: 'live performance peinture, peinture en relief, pigments turquoise or, Gaïa, Nathalie Falck, Strasbourg',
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
    return (results ?? []).map((row) => ({
      ...row,
      media_type: row.media_type === 'video' ? 'video' : 'image',
      video_src: row.video_src || null,
    }));
  } catch {
    return [];
  }
}

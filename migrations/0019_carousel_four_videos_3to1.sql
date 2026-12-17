-- Expand showcase carousel to 12 artworks + 4 live performance videos (exact 3 images : 1 video cadence)
UPDATE carousel_slides SET position = 1, media_type = 'image' WHERE id = 'slide-1';
UPDATE carousel_slides SET position = 2, media_type = 'image' WHERE id = 'slide-2';
UPDATE carousel_slides SET position = 3, media_type = 'image' WHERE id = 'slide-3';
UPDATE carousel_slides SET position = 5, media_type = 'image' WHERE id = 'slide-4';
UPDATE carousel_slides SET position = 6, media_type = 'image' WHERE id = 'slide-5';
UPDATE carousel_slides SET position = 7, media_type = 'image' WHERE id = 'slide-6';
UPDATE carousel_slides SET position = 8, media_type = 'video' WHERE id = 'video-live-2';
UPDATE carousel_slides SET position = 16, media_type = 'video' WHERE id = 'video-live-1';

INSERT INTO carousel_slides (id, title, caption, image_src, video_src, media_type, seo_alt, seo_title, seo_keywords, position, published, created_at, updated_at)
VALUES
  (
    'video-live-4',
    'L’Épreuve du Feu',
    'Live performance · Création par la flamme sur toile Gaïa',
    '/videos/live-performance-4-poster.jpg',
    '/videos/live-performance-4.mp4',
    'video',
    'Live performance de Nathalie Falck autour d’une toile ronde Gaïa entourée de flammes dans son atelier à Strasbourg',
    'L’Épreuve du Feu — Live performance · Nathalie Falck',
    'live performance feu peinture, Nathalie Falck, toile Gaïa, art contemporain Strasbourg, création en direct',
    4,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'slide-7',
    'Horizon Vertical',
    'Format carré · Relief minéral & présence architecturale',
    '/demo/portfolio/carre-escalier.jpg',
    NULL,
    'image',
    'Tableau carré original Horizon Vertical en relief bleu et feuille d’or installé dans un intérieur contemporain par Nathalie Falck',
    'Horizon Vertical — Tableau contemporain en relief · Nathalie Falck',
    'tableau carré contemporain, peinture relief bleu or, Nathalie Falck, Strasbourg',
    9,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'slide-8',
    'Continents d’Or',
    'Détail matière · Feuille d’or & reliefs sculptés',
    '/demo/portfolio/detail-europe.jpg',
    NULL,
    'image',
    'Détail des continents sculptés en relief et dorés à la feuille d’or sur une toile Gaïa de Nathalie Falck',
    'Continents d’Or — Détail matière en relief · Nathalie Falck',
    'détail feuille d’or, continents relief, peinture Gaïa, Nathalie Falck',
    10,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'slide-9',
    'Abysses Turquoise',
    'Détail macro · Glacis océaniques & pigments minéraux',
    '/demo/portfolio/macro-ocean.jpg',
    NULL,
    'image',
    'Vue macro des glacis turquoise, pigments profonds et textures organiques d’une création originale de Nathalie Falck',
    'Abysses Turquoise — Détail macro · Nathalie Falck',
    'pigments turquoise, glacis peinture relief, art contemporain Strasbourg, Nathalie Falck',
    11,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'video-live-3',
    'Naissance des Océans',
    'Live performance · Fusion des pigments bleus & émeraude',
    '/videos/live-performance-3-poster.jpg',
    '/videos/live-performance-3.mp4',
    'video',
    'Nathalie Falck en live performance travaillant les pigments bleus et émeraude sur une grande toile ronde Gaïa en relief',
    'Naissance des Océans — Live performance · Nathalie Falck',
    'live performance peinture, pigments bleus émeraude, toile ronde Gaïa, Nathalie Falck',
    12,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'slide-10',
    'Trilogie Planétaire',
    'Triptyque carré · Trois regards sur la Terre',
    '/demo/oeuvre-triptyque.jpg',
    NULL,
    'image',
    'Triptyque de trois toiles carrées Gaïa en relief bleu et or signé Nathalie Falck',
    'Trilogie Planétaire — Triptyque original · Nathalie Falck',
    'triptyque peinture relief, toiles carrées Gaïa, art contemporain, Nathalie Falck',
    13,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'slide-11',
    'Constellation Nocturne',
    'Format carré · Halo lumineux & bleu profond',
    '/demo/oeuvre-constellation.jpg',
    NULL,
    'image',
    'Toile carrée Constellation Nocturne au halo lumineux bleu profond réalisée à la main par Nathalie Falck',
    'Constellation Nocturne — Toile originale · Nathalie Falck',
    'toile halo lumineux, bleu profond, peinture contemporaine, Nathalie Falck',
    14,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'slide-12',
    'Éclat Minéral',
    'Détail matière · Dorure & matière sculptée',
    '/demo/detail-relief-or.jpg',
    NULL,
    'image',
    'Gros plan sur la dorure et la matière minérale sculptée à la main par Nathalie Falck à Strasbourg',
    'Éclat Minéral — Détail dorure & relief · Nathalie Falck',
    'feuille d’or peinture, relief minéral, atelier Nathalie Falck, Strasbourg',
    15,
    1,
    datetime('now'),
    datetime('now')
  )
ON CONFLICT(id) DO UPDATE SET
  title = excluded.title,
  caption = excluded.caption,
  image_src = excluded.image_src,
  video_src = excluded.video_src,
  media_type = excluded.media_type,
  seo_alt = excluded.seo_alt,
  seo_title = excluded.seo_title,
  seo_keywords = excluded.seo_keywords,
  position = excluded.position,
  published = 1,
  updated_at = datetime('now');

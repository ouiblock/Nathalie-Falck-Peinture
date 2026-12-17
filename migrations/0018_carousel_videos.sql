-- Add video media support to carousel_slides and alternate 3 images : 1 live performance video
ALTER TABLE carousel_slides ADD COLUMN media_type TEXT NOT NULL DEFAULT 'image';
ALTER TABLE carousel_slides ADD COLUMN video_src TEXT;

-- Ensure 3 images -> 1 video -> 3 images -> 1 video ordering
UPDATE carousel_slides SET position = 1, media_type = 'image' WHERE id = 'slide-1';
UPDATE carousel_slides SET position = 2, media_type = 'image' WHERE id = 'slide-2';
UPDATE carousel_slides SET position = 3, media_type = 'image' WHERE id = 'slide-3';
UPDATE carousel_slides SET position = 5, media_type = 'image' WHERE id = 'slide-4';
UPDATE carousel_slides SET position = 6, media_type = 'image' WHERE id = 'slide-5';
UPDATE carousel_slides SET position = 7, media_type = 'image' WHERE id = 'slide-6';

INSERT INTO carousel_slides (id, title, caption, image_src, video_src, media_type, seo_alt, seo_title, seo_keywords, position, published, created_at, updated_at)
VALUES
  (
    'video-live-1',
    'Alchimie de la Matière',
    'Live performance · Pigments, eau sacrée & éclats d’or',
    '/videos/live-performance-1-poster.jpg',
    '/videos/live-performance-1.mp4',
    'video',
    'Live performance de Nathalie Falck : fusion des pigments turquoise, bleu profond et éclats dorés sur toile ronde Gaïa en relief',
    'Alchimie de la Matière — Live performance · Atelier Nathalie Falck',
    'live performance peinture, peinture en relief, pigments turquoise or, Gaïa, Nathalie Falck, Strasbourg',
    4,
    1,
    datetime('now'),
    datetime('now')
  ),
  (
    'video-live-2',
    'Le Geste à l’Atelier',
    'Live performance · Nathalie Falck en création sur toile ronde',
    '/videos/live-performance-2-poster.jpg',
    '/videos/live-performance-2.mp4',
    'video',
    'Nathalie Falck filmée en live performance dans son atelier à Strasbourg, sculptant et peignant en direct une grande toile circulaire Gaïa',
    'Le Geste à l’Atelier — Live performance · Nathalie Falck',
    'Nathalie Falck live performance, artiste peintre au travail, création toile ronde Gaïa, atelier Strasbourg',
    8,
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

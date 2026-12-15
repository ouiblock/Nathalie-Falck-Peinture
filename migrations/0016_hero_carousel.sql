-- Migration 0016: Neuroscience-paced hero showcase carousel with automatic SEO metadata

CREATE TABLE IF NOT EXISTS carousel_slides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  image_src TEXT NOT NULL,
  seo_alt TEXT NOT NULL,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT OR REPLACE INTO carousel_slides (id, title, caption, image_src, seo_alt, seo_title, seo_keywords, position, published, created_at, updated_at) VALUES
  ('slide-1', 'Gaïa Glacier & Feuille d’Or', 'Format rond · Relief minéral & pigments turquoise', '/demo/portfolio/rond-glacier.jpg', 'Œuvre originale ronde Gaïa Glacier en relief minéral bleu turquoise et feuille d’or par Nathalie Falck, artiste peintre à Strasbourg', 'Gaïa Glacier & Feuille d’Or — Peinture originale en relief · Nathalie Falck', 'peinture en relief, toile ronde, feuille d’or, Gaïa, Nathalie Falck, Strasbourg, art contemporain', 0, 1, '2026-12-15T14:00:00Z', '2026-12-15T14:00:00Z'),
  ('slide-2', 'Halo Céleste à l’Atelier', 'Format carré · Pigments profonds & lumière dorée', '/demo/portfolio/halo-chevalet.jpg', 'Toile carrée originale Halo Céleste présentée sur chevalet dans l’atelier de Nathalie Falck à Strasbourg, pigments bleus et or', 'Halo Céleste — Tableau original sur toile · Nathalie Falck', 'tableau contemporain bleu or, toile carrée halo, peinture vibratoire Gaïa, Nathalie Falck', 1, 1, '2026-12-15T14:00:00Z', '2026-12-15T14:00:00Z'),
  ('slide-3', 'Harmonie Dorée', 'Grand format rond · Présence architecturale', '/demo/portfolio/rond-piano.jpg', 'Œuvre circulaire originale Harmonie Dorée en relief bleu et feuille d’or exposée dans un salon contemporain par Nathalie Falck', 'Harmonie Dorée — Œuvre circulaire originale · Nathalie Falck', 'toile ronde grand format, feuille d’or, pièce unique, art contemporain Strasbourg, Nathalie Falck', 2, 1, '2026-12-15T14:00:00Z', '2026-12-15T14:00:00Z'),
  ('slide-4', 'Origine en Galerie', 'Format carré · Terres ocre-or & océans turquoise', '/demo/portfolio/carre-galerie.jpg', 'Peinture contemporaine en relief Origine représentant la planète Gaïa en pigments minéraux et dorure par Nathalie Falck', 'Origine en Galerie — Tableau contemporain en relief · Nathalie Falck', 'peinture planète terre relief, feuille d’or, tableau carré galerie, Nathalie Falck', 3, 1, '2026-12-15T14:00:00Z', '2026-12-15T14:00:00Z'),
  ('slide-5', 'Souffle d’Hiver', 'Format rond · Glacis polaires & éclats d’or', '/demo/portfolio/rond-hiver.jpg', 'Toile circulaire originale Souffle d’Hiver aux nuances glacées et dorées réalisée à la main par Nathalie Falck', 'Souffle d’Hiver — Toile circulaire originale · Nathalie Falck', 'toile ronde contemporaine, peinture glacis bleu, relief minéral, Nathalie Falck', 4, 1, '2026-12-15T14:00:00Z', '2026-12-15T14:00:00Z'),
  ('slide-6', 'Matière & Lumière d’Or', 'Détail matière · Reliefs sculptés et craquelures minérales', '/demo/portfolio/macro-relief.jpg', 'Détail macro des reliefs minéraux sculptés, pigments turquoise et feuille d’or sur une création originale de Nathalie Falck', 'Matière & Lumière d’Or — Détail matière · Nathalie Falck', 'détail peinture relief, texture minérale, feuille d’or, savoir-faire artiste peintre Strasbourg', 5, 1, '2026-12-15T14:00:00Z', '2026-12-15T14:00:00Z');

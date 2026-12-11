-- Migration 0013: Official Gaïa catalog artworks (all round 20-120 cm & square Classique 30-150 cm, excluding Zen series)
-- Also updates configurator default sizes in settings.

INSERT INTO settings (key, value, updated_at) VALUES
  ('custom_round_diameters', '20,30,40,50,60,70,80,90,100,110,120', '2026-12-11T10:30:00Z'),
  ('custom_square_sizes', '30x30,40x40,50x50,60x60,70x70,80x80,90x90,100x100,120x120,150x150', '2026-12-11T10:30:00Z')
ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at;

-- 11 Round Gaïa Artworks (Ø 20 cm to Ø 120 cm)
INSERT OR REPLACE INTO artworks (id, slug, title, year, technique, width_cm, height_cm, diameter_cm, format, price_cents, currency, status, description, created_at, updated_at) VALUES
  ('gaia-rond-20', 'gaia-ronde-20', 'Gaïa Ronde — Lagon Polaire Ø 20 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 20, 'rond', 9500, 'EUR', 'available', 'Toile vibratoire Gaïa format intime Ø 20 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-30', 'gaia-ronde-30', 'Gaïa Ronde — Écume & Or Ø 30 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 30, 'rond', 15000, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 30 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-40', 'gaia-ronde-40', 'Gaïa Ronde — Azur Profond Ø 40 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 40, 'rond', 35000, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 40 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-50', 'gaia-ronde-50', 'Gaïa Ronde — Terre Émeraude Ø 50 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 50, 'rond', 49500, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 50 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-60', 'gaia-ronde-60', 'Gaïa Ronde — Relief Solaire Ø 60 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 60, 'rond', 59500, 'EUR', 'available', 'Toile vibratoire Gaïa format privilégié Ø 60 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-70', 'gaia-ronde-70', 'Gaïa Ronde — Continent d’Or Ø 70 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 70, 'rond', 99500, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 70 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-80', 'gaia-ronde-80', 'Gaïa Ronde — Ocre & Océan Ø 80 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 80, 'rond', 131100, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 80 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-90', 'gaia-ronde-90', 'Gaïa Ronde — Souffle Boréal Ø 90 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 90, 'rond', 189000, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 90 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-100', 'gaia-ronde-100', 'Gaïa Ronde — Terre Cuivrée Ø 100 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 100, 'rond', 245000, 'EUR', 'available', 'Toile vibratoire Gaïa pièce maîtresse Ø 100 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-110', 'gaia-ronde-110', 'Gaïa Ronde — Écume Céleste Ø 110 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or', NULL, NULL, 110, 'rond', 357000, 'EUR', 'available', 'Toile vibratoire Gaïa grand format Ø 110 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-rond-120', 'gaia-ronde-120', 'Gaïa Ronde — Horizon d’Or Ø 120 cm', '2026', 'Techniques mixtes, relief minéral, pigments, eau sacrée bénie et feuille d’or (châssis spécial)', NULL, NULL, 120, 'rond', 567000, 'EUR', 'available', 'Toile vibratoire Gaïa Ø 120 cm sur châssis spécial. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),

-- 10 Square Gaïa Classique Artworks (30×30 cm to 150×150 cm, excluding Zen series)
  ('gaia-carre-30', 'gaia-carree-30x30', 'Gaïa Carrée — Halo Doré 30 × 30 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 30, 30, NULL, 'carre', 29900, 'EUR', 'available', 'Toile vibratoire Gaïa classique 30 × 30 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-40', 'gaia-carree-40x40', 'Gaïa Carrée — Sphère de Glace 40 × 40 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 40, 40, NULL, 'carre', 39900, 'EUR', 'available', 'Toile vibratoire Gaïa classique 40 × 40 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-50', 'gaia-carree-50x50', 'Gaïa Carrée — Nuit Étoilée 50 × 50 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 50, 50, NULL, 'carre', 49900, 'EUR', 'available', 'Toile vibratoire Gaïa classique 50 × 50 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-60', 'gaia-carree-60x60', 'Gaïa Carrée — Halo Doré 60 × 60 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 60, 60, NULL, 'carre', 65900, 'EUR', 'available', 'Toile vibratoire Gaïa classique format équilibre salon 60 × 60 cm. Pièce unique signée avec certificat d’authenticité.', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-70', 'gaia-carree-70x70', 'Gaïa Carrée — Sphère de Glace 70 × 70 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 70, 70, NULL, 'carre', 105900, 'EUR', 'available', 'Toile vibratoire Gaïa classique 70 × 70 cm. Éligible option Dragon Gaïa (+20 %).', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-80', 'gaia-carree-80x80', 'Gaïa Carrée — Nuit Étoilée 80 × 80 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 80, 80, NULL, 'carre', 155900, 'EUR', 'available', 'Toile vibratoire Gaïa classique 80 × 80 cm. Éligible option Dragon Gaïa (+20 %).', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-90', 'gaia-carree-90x90', 'Gaïa Carrée — Halo Doré 90 × 90 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 90, 90, NULL, 'carre', 185900, 'EUR', 'available', 'Toile vibratoire Gaïa classique 90 × 90 cm. Éligible option Dragon Gaïa (+20 %).', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-100', 'gaia-carree-100x100', 'Gaïa Carrée — Sphère de Glace 100 × 100 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 100, 100, NULL, 'carre', 255900, 'EUR', 'available', 'Toile vibratoire Gaïa classique pièce maîtresse 100 × 100 cm. Éligible Dragon Gaïa (+20 %) et Gold Gaïa (+30 %).', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-120', 'gaia-carree-120x120', 'Gaïa Carrée — Nuit Étoilée 120 × 120 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 120, 120, NULL, 'carre', 350000, 'EUR', 'available', 'Toile vibratoire Gaïa classique grand format 120 × 120 cm (3 500 € à 4 600 € selon matière).', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z'),
  ('gaia-carre-150', 'gaia-carree-150x150', 'Gaïa Carrée — Halo Monumental 150 × 150 cm', '2026', 'Techniques mixtes en relief, pigments, eau sacrée bénie et feuille d’or sur toile', 150, 150, NULL, 'carre', 550000, 'EUR', 'available', 'Toile vibratoire Gaïa classique format monumental 150 × 150 cm (5 500 € à 7 500 € selon matière).', '2026-12-11T10:30:00Z', '2026-12-11T10:30:00Z');

-- Primary + Macro texture images for all 21 Gaïa catalog artworks
INSERT OR REPLACE INTO artwork_images (id, artwork_id, r2_key, alt, position, created_at) VALUES
  ('img-gaia-r20-0', 'gaia-rond-20', '/demo/configurator/rond-1.png', 'Gaïa Ronde Lagon Polaire Ø 20 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r20-1', 'gaia-rond-20', '/demo/configurator/rond-1-macro.jpg', 'Détail matière Lagon Polaire', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r30-0', 'gaia-rond-30', '/demo/configurator/rond-2.png', 'Gaïa Ronde Écume & Or Ø 30 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r30-1', 'gaia-rond-30', '/demo/configurator/rond-2-macro.jpg', 'Détail matière Écume & Or', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r40-0', 'gaia-rond-40', '/demo/configurator/rond-3.png', 'Gaïa Ronde Azur Profond Ø 40 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r40-1', 'gaia-rond-40', '/demo/configurator/rond-3-macro.jpg', 'Détail matière Azur Profond', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r50-0', 'gaia-rond-50', '/demo/configurator/rond-4.png', 'Gaïa Ronde Terre Émeraude Ø 50 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r50-1', 'gaia-rond-50', '/demo/configurator/rond-4-macro.jpg', 'Détail matière Terre Émeraude', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r60-0', 'gaia-rond-60', '/demo/configurator/rond-5.png', 'Gaïa Ronde Relief Solaire Ø 60 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r60-1', 'gaia-rond-60', '/demo/configurator/rond-5-macro.jpg', 'Détail matière Relief Solaire', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r70-0', 'gaia-rond-70', '/demo/configurator/rond-6.png', 'Gaïa Ronde Continent d’Or Ø 70 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r70-1', 'gaia-rond-70', '/demo/configurator/rond-6-macro.jpg', 'Détail matière Continent d’Or', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r80-0', 'gaia-rond-80', '/demo/configurator/rond-7.png', 'Gaïa Ronde Ocre & Océan Ø 80 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r80-1', 'gaia-rond-80', '/demo/configurator/rond-7-macro.jpg', 'Détail matière Ocre & Océan', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r90-0', 'gaia-rond-90', '/demo/configurator/rond-8.png', 'Gaïa Ronde Souffle Boréal Ø 90 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r90-1', 'gaia-rond-90', '/demo/configurator/rond-8-macro.jpg', 'Détail matière Souffle Boréal', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r100-0', 'gaia-rond-100', '/demo/configurator/rond-9.png', 'Gaïa Ronde Terre Cuivrée Ø 100 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r100-1', 'gaia-rond-100', '/demo/configurator/rond-9-macro.jpg', 'Détail matière Terre Cuivrée', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r110-0', 'gaia-rond-110', '/demo/configurator/rond-2.png', 'Gaïa Ronde Écume Céleste Ø 110 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r110-1', 'gaia-rond-110', '/demo/configurator/rond-2-macro.jpg', 'Détail matière Écume Céleste', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-r120-0', 'gaia-rond-120', '/demo/configurator/rond-6.png', 'Gaïa Ronde Horizon d’Or Ø 120 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-r120-1', 'gaia-rond-120', '/demo/configurator/rond-6-macro.jpg', 'Détail matière Horizon d’Or', 1, '2026-12-11T10:30:00Z'),

  ('img-gaia-c30-0', 'gaia-carre-30', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo Doré 30 × 30 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c30-1', 'gaia-carre-30', '/demo/configurator/carre-1-macro.jpg', 'Détail matière Halo Doré', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c40-0', 'gaia-carre-40', '/demo/configurator/carre-2.png', 'Gaïa Carrée Sphère de Glace 40 × 40 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c40-1', 'gaia-carre-40', '/demo/configurator/carre-2-macro.jpg', 'Détail matière Sphère de Glace', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c50-0', 'gaia-carre-50', '/demo/configurator/carre-3.png', 'Gaïa Carrée Nuit Étoilée 50 × 50 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c50-1', 'gaia-carre-50', '/demo/configurator/carre-3-macro.jpg', 'Détail matière Nuit Étoilée', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c60-0', 'gaia-carre-60', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo Doré 60 × 60 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c60-1', 'gaia-carre-60', '/demo/configurator/carre-1-macro.jpg', 'Détail matière Halo Doré', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c70-0', 'gaia-carre-70', '/demo/configurator/carre-2.png', 'Gaïa Carrée Sphère de Glace 70 × 70 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c70-1', 'gaia-carre-70', '/demo/configurator/carre-2-macro.jpg', 'Détail matière Sphère de Glace', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c80-0', 'gaia-carre-80', '/demo/configurator/carre-3.png', 'Gaïa Carrée Nuit Étoilée 80 × 80 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c80-1', 'gaia-carre-80', '/demo/configurator/carre-3-macro.jpg', 'Détail matière Nuit Étoilée', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c90-0', 'gaia-carre-90', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo Doré 90 × 90 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c90-1', 'gaia-carre-90', '/demo/configurator/carre-1-macro.jpg', 'Détail matière Halo Doré', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c100-0', 'gaia-carre-100', '/demo/configurator/carre-2.png', 'Gaïa Carrée Sphère de Glace 100 × 100 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c100-1', 'gaia-carre-100', '/demo/configurator/carre-2-macro.jpg', 'Détail matière Sphère de Glace', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c120-0', 'gaia-carre-120', '/demo/configurator/carre-3.png', 'Gaïa Carrée Nuit Étoilée 120 × 120 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c120-1', 'gaia-carre-120', '/demo/configurator/carre-3-macro.jpg', 'Détail matière Nuit Étoilée', 1, '2026-12-11T10:30:00Z'),
  ('img-gaia-c150-0', 'gaia-carre-150', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo Monumental 150 × 150 cm', 0, '2026-12-11T10:30:00Z'),
  ('img-gaia-c150-1', 'gaia-carre-150', '/demo/configurator/carre-1-macro.jpg', 'Détail matière Halo Monumental', 1, '2026-12-11T10:30:00Z');

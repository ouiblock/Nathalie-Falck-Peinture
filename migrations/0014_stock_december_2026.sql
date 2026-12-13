-- Migration 0014: New available stock artworks (December 2026) with placeholder illustrations

INSERT OR REPLACE INTO artworks (id, slug, title, year, technique, width_cm, height_cm, diameter_cm, format, price_cents, currency, status, description, created_at, updated_at) VALUES
  -- Gaïa Rondes
  ('stock-gaia-r20', 'stock-gaia-ronde-20', 'Gaïa Ronde Ø 20 cm', '2026', 'Techniques mixtes, relief minéral, pigments et feuille d’or', NULL, NULL, 20, 'rond', 7500, 'EUR', 'available', 'Toile vibratoire Gaïa ronde Ø 20 cm (75 € ou 95 € selon modèle).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r20-eclipse', 'stock-gaia-ronde-20-eclipse', 'Gaïa Ronde Ø 20 cm — Série Éclipse rétroéclairée', '2026', 'Techniques mixtes en relief, système rétroéclairé', NULL, NULL, 20, 'rond', 12100, 'EUR', 'available', 'Série Éclipse rétroéclairée Ø 20 cm. Pièce unique disponible.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r30-eclipse', 'stock-gaia-ronde-30-eclipse', 'Gaïa Ronde Ø 30 cm — Série Éclipse rétroéclairée & phosphorescente', '2026', 'Techniques mixtes en relief, pigments phosphorescents et rétroéclairage', NULL, NULL, 30, 'rond', 14100, 'EUR', 'available', 'Série Éclipse rétroéclairée et phosphorescente Ø 30 cm (1 exemplaire disponible).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r50-violette', 'stock-gaia-ronde-50-violette', 'Gaïa Ronde Ø 50 cm — Spéciale Violette', '2026', 'Techniques mixtes, relief minéral, pigments violets et feuille d’or', NULL, NULL, 50, 'rond', 44400, 'EUR', 'available', 'Pièce unique spéciale violette Ø 50 cm (1 exemplaire disponible).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r60', 'stock-gaia-ronde-60', 'Gaïa Ronde Ø 60 cm', '2026', 'Techniques mixtes, relief minéral, pigments et feuille d’or', NULL, NULL, 60, 'rond', 55500, 'EUR', 'available', 'Toile vibratoire Gaïa ronde Ø 60 cm (2 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r70', 'stock-gaia-ronde-70', 'Gaïa Ronde Ø 70 cm', '2026', 'Techniques mixtes, relief minéral, pigments et feuille d’or', NULL, NULL, 70, 'rond', 88800, 'EUR', 'available', 'Toile vibratoire Gaïa ronde Ø 70 cm — 888 € / 950 € selon pièce (5 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r80', 'stock-gaia-ronde-80', 'Gaïa Ronde Ø 80 cm', '2026', 'Techniques mixtes, relief minéral, pigments et feuille d’or', NULL, NULL, 80, 'rond', 111100, 'EUR', 'available', 'Toile vibratoire Gaïa ronde Ø 80 cm (3 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-r110', 'stock-gaia-ronde-110', 'Gaïa Ronde Ø 110 cm', '2026', 'Techniques mixtes, relief minéral, pigments et feuille d’or', NULL, NULL, 110, 'rond', 365000, 'EUR', 'available', 'Grand format Gaïa ronde Ø 110 cm disponible.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),

  -- Moon Rondes
  ('stock-moon-r20', 'stock-moon-ronde-20', 'Moon Ronde Ø 20 cm — Rétroéclairée', '2026', 'Techniques mixtes en relief, système rétroéclairé', NULL, NULL, 20, 'rond', 8500, 'EUR', 'available', 'Série Moon ronde rétroéclairée Ø 20 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-moon-r30', 'stock-moon-ronde-30', 'Moon Ronde Ø 30 cm — Rétroéclairée', '2026', 'Techniques mixtes en relief, système rétroéclairé', NULL, NULL, 30, 'rond', 13100, 'EUR', 'available', 'Série Moon ronde rétroéclairée Ø 30 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-moon-r40', 'stock-moon-ronde-40', 'Moon Ronde Ø 40 cm — Rétroéclairée', '2026', 'Techniques mixtes en relief, système rétroéclairé', NULL, NULL, 40, 'rond', 15100, 'EUR', 'available', 'Série Moon ronde rétroéclairée Ø 40 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),

  -- Moon et Sun Carrées avec Halo
  ('stock-moonsun-c20', 'stock-moon-sun-carree-20', 'Moon & Sun Carrée avec Halo 20 × 20 cm', '2026', 'Techniques mixtes en relief sur toile avec halo lumineux', 20, 20, NULL, 'carre', 6500, 'EUR', 'available', 'Série Moon & Sun carrée avec halo 20 × 20 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-moonsun-c30', 'stock-moon-sun-carree-30', 'Moon & Sun Carrée avec Halo 30 × 30 cm', '2026', 'Techniques mixtes en relief sur toile avec halo lumineux', 30, 30, NULL, 'carre', 12100, 'EUR', 'available', 'Série Moon & Sun carrée avec halo 30 × 30 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-moonsun-c40', 'stock-moon-sun-carree-40', 'Moon & Sun Carrée avec Halo 40 × 40 cm', '2026', 'Techniques mixtes en relief sur toile avec halo lumineux', 40, 40, NULL, 'carre', 13100, 'EUR', 'available', 'Série Moon & Sun carrée avec halo 40 × 40 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),

  -- Gaïa Carrées avec Halo — Série Zen
  ('stock-zen-c20', 'stock-gaia-zen-carree-20', 'Gaïa Carrée Série Zen 20 × 20 cm (Prix spécial Noël)', '2026', 'Techniques mixtes en relief avec halo sur toile', 20, 20, NULL, 'carre', 5500, 'EUR', 'available', 'Série Zen avec halo 20 × 20 cm — Prix spécial Noël.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-zen-c30', 'stock-gaia-zen-carree-30', 'Gaïa Carrée Série Zen 30 × 30 cm', '2026', 'Techniques mixtes en relief avec halo sur toile', 30, 30, NULL, 'carre', 15000, 'EUR', 'available', 'Série Zen avec halo 30 × 30 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-zen-c40-petite', 'stock-gaia-zen-carree-40-petite', 'Gaïa Carrée Série Zen 40 × 40 cm — Petite Terre', '2026', 'Techniques mixtes en relief avec halo sur toile', 40, 40, NULL, 'carre', 16500, 'EUR', 'available', 'Série Zen avec halo 40 × 40 cm — modèle Petite Terre.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-zen-c40-grande', 'stock-gaia-zen-carree-40-grande', 'Gaïa Carrée Série Zen 40 × 40 cm — Grande Terre', '2026', 'Techniques mixtes en relief avec halo sur toile', 40, 40, NULL, 'carre', 22200, 'EUR', 'available', 'Série Zen avec halo 40 × 40 cm — modèle Grande Terre.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),

  -- Gaïa Carrées avec Halo
  ('stock-gaia-c40', 'stock-gaia-halo-carree-40', 'Gaïa Carrée avec Halo 40 × 40 cm', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 40, 40, NULL, 'carre', 39500, 'EUR', 'available', 'Gaïa carrée avec halo 40 × 40 cm (5 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c50', 'stock-gaia-halo-carree-50', 'Gaïa Carrée avec Halo 50 × 50 cm (dont 1 violette)', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 50, 50, NULL, 'carre', 49500, 'EUR', 'available', 'Gaïa carrée avec halo 50 × 50 cm — 3 exemplaires disponibles dont 1 violette.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c60', 'stock-gaia-halo-carree-60', 'Gaïa Carrée avec Halo 60 × 60 cm', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 60, 60, NULL, 'carre', 65500, 'EUR', 'available', 'Gaïa carrée avec halo 60 × 60 cm (2 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c70', 'stock-gaia-halo-carree-70', 'Gaïa Carrée avec Halo 70 × 70 cm (Prix spécial Noël)', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 70, 70, NULL, 'carre', 75500, 'EUR', 'available', 'Gaïa carrée avec halo 70 × 70 cm — Prix spécial Noël (2 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c80', 'stock-gaia-halo-carree-80', 'Gaïa Carrée avec Halo 80 × 80 cm (2 pépites Noël)', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 80, 80, NULL, 'carre', 145900, 'EUR', 'available', 'Gaïa carrée avec halo 80 × 80 cm — 2 pépites à prix spécial Noël.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c90', 'stock-gaia-halo-carree-90', 'Gaïa Carrée avec Halo 90 × 90 cm', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 90, 90, NULL, 'carre', 185900, 'EUR', 'available', 'Gaïa carrée avec halo 90 × 90 cm (3 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c100', 'stock-gaia-halo-carree-100', 'Gaïa Carrée avec Halo 100 × 100 cm', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 100, 100, NULL, 'carre', 255900, 'EUR', 'available', 'Gaïa carrée avec halo 100 × 100 cm (2 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-gaia-c120', 'stock-gaia-halo-carree-120', 'Gaïa Carrée avec Halo 120 × 120 cm', '2026', 'Techniques mixtes en relief, pigments et feuille d’or avec halo', 120, 120, NULL, 'carre', 385000, 'EUR', 'available', 'Gaïa carrée avec halo 120 × 120 cm (2 exemplaires disponibles).', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),

  -- Map monde street art, Galaxies Univers Zen, Lagoon & Chamane
  ('stock-mapmonde-c30', 'stock-map-monde-street-art-30', 'Map Monde Street Art — Série limitée unique 30 × 30 cm', '2026', 'Techniques mixtes street art en relief sur toile', 30, 30, NULL, 'carre', 14100, 'EUR', 'available', 'Série limitée unique Map Monde Street Art 30 × 30 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-galaxies-c30', 'stock-galaxies-univers-zen-30', 'Galaxies Univers Zen avec Halo 30 × 30 cm', '2026', 'Techniques mixtes en relief avec halo sur toile', 30, 30, NULL, 'carre', 9500, 'EUR', 'available', 'Série Galaxies Univers Zen avec halo 30 × 30 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-galaxies-c40', 'stock-galaxies-univers-zen-40', 'Galaxies Univers Zen avec Halo 40 × 40 cm', '2026', 'Techniques mixtes en relief avec halo sur toile', 40, 40, NULL, 'carre', 11500, 'EUR', 'available', 'Série Galaxies Univers Zen avec halo 40 × 40 cm.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z'),
  ('stock-lagoon-chamane-c30', 'stock-lagoon-chamane-30', 'Lagoon & Chamane 30 × 30 cm (avec cadre américain)', '2026', 'Techniques mixtes en relief sur toile, caisse américaine incluse', 30, 30, NULL, 'carre', 15000, 'EUR', 'available', 'Œuvre Lagoon & Chamane 30 × 30 cm livrée avec cadre américain.', '2026-12-13T13:40:00Z', '2026-12-13T13:40:00Z');

-- Placeholder illustrations (existing configurator visuals + macro textures)
INSERT OR REPLACE INTO artwork_images (id, artwork_id, r2_key, alt, position, created_at) VALUES
  ('img-st-gr20-0', 'stock-gaia-r20', '/demo/configurator/rond-1.png', 'Gaïa Ronde Ø 20 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr20-1', 'stock-gaia-r20', '/demo/configurator/rond-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr20e-0', 'stock-gaia-r20-eclipse', '/demo/configurator/rond-3.png', 'Gaïa Ronde Ø 20 cm Éclipse (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr20e-1', 'stock-gaia-r20-eclipse', '/demo/configurator/rond-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr30e-0', 'stock-gaia-r30-eclipse', '/demo/configurator/rond-8.png', 'Gaïa Ronde Ø 30 cm Éclipse (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr30e-1', 'stock-gaia-r30-eclipse', '/demo/configurator/rond-8-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr50v-0', 'stock-gaia-r50-violette', '/demo/configurator/rond-5.png', 'Gaïa Ronde Ø 50 cm Violette (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr50v-1', 'stock-gaia-r50-violette', '/demo/configurator/rond-5-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr60-0', 'stock-gaia-r60', '/demo/configurator/rond-2.png', 'Gaïa Ronde Ø 60 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr60-1', 'stock-gaia-r60', '/demo/configurator/rond-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr70-0', 'stock-gaia-r70', '/demo/configurator/rond-6.png', 'Gaïa Ronde Ø 70 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr70-1', 'stock-gaia-r70', '/demo/configurator/rond-6-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr80-0', 'stock-gaia-r80', '/demo/configurator/rond-7.png', 'Gaïa Ronde Ø 80 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr80-1', 'stock-gaia-r80', '/demo/configurator/rond-7-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gr110-0', 'stock-gaia-r110', '/demo/configurator/rond-9.png', 'Gaïa Ronde Ø 110 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gr110-1', 'stock-gaia-r110', '/demo/configurator/rond-9-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),

  ('img-st-mr20-0', 'stock-moon-r20', '/demo/configurator/rond-8.png', 'Moon Ronde Ø 20 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-mr20-1', 'stock-moon-r20', '/demo/configurator/rond-8-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-mr30-0', 'stock-moon-r30', '/demo/configurator/rond-1.png', 'Moon Ronde Ø 30 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-mr30-1', 'stock-moon-r30', '/demo/configurator/rond-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-mr40-0', 'stock-moon-r40', '/demo/configurator/rond-3.png', 'Moon Ronde Ø 40 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-mr40-1', 'stock-moon-r40', '/demo/configurator/rond-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),

  ('img-st-ms20-0', 'stock-moonsun-c20', '/demo/configurator/carre-2.png', 'Moon & Sun 20 × 20 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-ms20-1', 'stock-moonsun-c20', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-ms30-0', 'stock-moonsun-c30', '/demo/configurator/carre-1.png', 'Moon & Sun 30 × 30 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-ms30-1', 'stock-moonsun-c30', '/demo/configurator/carre-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-ms40-0', 'stock-moonsun-c40', '/demo/configurator/carre-3.png', 'Moon & Sun 40 × 40 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-ms40-1', 'stock-moonsun-c40', '/demo/configurator/carre-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),

  ('img-st-z20-0', 'stock-zen-c20', '/demo/configurator/carre-1.png', 'Gaïa Zen 20 × 20 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-z20-1', 'stock-zen-c20', '/demo/configurator/carre-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-z30-0', 'stock-zen-c30', '/demo/configurator/carre-2.png', 'Gaïa Zen 30 × 30 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-z30-1', 'stock-zen-c30', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-z40p-0', 'stock-zen-c40-petite', '/demo/configurator/carre-2.png', 'Gaïa Zen 40 × 40 cm Petite Terre (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-z40p-1', 'stock-zen-c40-petite', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-z40g-0', 'stock-zen-c40-grande', '/demo/configurator/carre-1.png', 'Gaïa Zen 40 × 40 cm Grande Terre (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-z40g-1', 'stock-zen-c40-grande', '/demo/configurator/carre-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),

  ('img-st-gc40-0', 'stock-gaia-c40', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo 40 × 40 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc40-1', 'stock-gaia-c40', '/demo/configurator/carre-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc50-0', 'stock-gaia-c50', '/demo/configurator/carre-3.png', 'Gaïa Carrée Halo 50 × 50 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc50-1', 'stock-gaia-c50', '/demo/configurator/carre-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc60-0', 'stock-gaia-c60', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo 60 × 60 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc60-1', 'stock-gaia-c60', '/demo/configurator/carre-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc70-0', 'stock-gaia-c70', '/demo/configurator/carre-2.png', 'Gaïa Carrée Halo 70 × 70 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc70-1', 'stock-gaia-c70', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc80-0', 'stock-gaia-c80', '/demo/configurator/carre-3.png', 'Gaïa Carrée Halo 80 × 80 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc80-1', 'stock-gaia-c80', '/demo/configurator/carre-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc90-0', 'stock-gaia-c90', '/demo/configurator/carre-1.png', 'Gaïa Carrée Halo 90 × 90 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc90-1', 'stock-gaia-c90', '/demo/configurator/carre-1-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc100-0', 'stock-gaia-c100', '/demo/configurator/carre-2.png', 'Gaïa Carrée Halo 100 × 100 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc100-1', 'stock-gaia-c100', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gc120-0', 'stock-gaia-c120', '/demo/configurator/carre-3.png', 'Gaïa Carrée Halo 120 × 120 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gc120-1', 'stock-gaia-c120', '/demo/configurator/carre-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),

  ('img-st-map30-0', 'stock-mapmonde-c30', '/demo/configurator/carre-3.png', 'Map Monde Street Art 30 × 30 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-map30-1', 'stock-mapmonde-c30', '/demo/configurator/carre-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gal30-0', 'stock-galaxies-c30', '/demo/configurator/carre-3.png', 'Galaxies Univers Zen 30 × 30 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gal30-1', 'stock-galaxies-c30', '/demo/configurator/carre-3-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-gal40-0', 'stock-galaxies-c40', '/demo/configurator/carre-2.png', 'Galaxies Univers Zen 40 × 40 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-gal40-1', 'stock-galaxies-c40', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z'),
  ('img-st-lag30-0', 'stock-lagoon-chamane-c30', '/demo/configurator/carre-2.png', 'Lagoon & Chamane 30 × 30 cm (illustration provisoire)', 0, '2026-12-13T13:40:00Z'),
  ('img-st-lag30-1', 'stock-lagoon-chamane-c30', '/demo/configurator/carre-2-macro.jpg', 'Détail matière', 1, '2026-12-13T13:40:00Z');

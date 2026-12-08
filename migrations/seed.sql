-- Seed data for local development (clearly marked DEMO DATA)

INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES
  ('vat_rate_bp', '550', '2026-12-08T12:00:00Z'),
  ('artist_email', 'nathalie@nathaliefalck.fr', '2026-12-08T12:00:00Z'),
  ('legal_name', 'Nathalie Falck — Entrepreneur individuel (Artiste-Auteur, APE 90.03A)', '2026-12-08T12:00:00Z'),
  ('legal_address', '19 Boulevard de Nancy, 67000 Strasbourg, France', '2026-12-08T12:00:00Z'),
  ('legal_siren', '429 502 446', '2026-12-08T12:00:00Z'),
  ('legal_siret', '429 502 446 00025', '2026-12-08T12:00:00Z'),
  ('legal_vat', 'FR90429502446', '2026-12-08T12:00:00Z'),
  ('transfer_iban_configured', 'false', '2026-12-08T12:00:00Z');

INSERT OR IGNORE INTO counters (name, value) VALUES
  ('invoice_2026', 0);

INSERT OR IGNORE INTO artworks (id, slug, title, year, technique, width_cm, height_cm, diameter_cm, format, price_cents, currency, status, description, created_at, updated_at) VALUES
  ('art-1', 'souffle-boreal', 'Souffle Boréal [Exemple]', '2025', 'Techniques mixtes, pâte de relief, pigments et feuille d’or sur support rond', NULL, NULL, 80, 'rond', 240000, 'EUR', 'available', 'Pièce unique en relief sculpté. [Données d’exemple — à valider]', '2026-12-01T10:00:00Z', '2026-12-01T10:00:00Z'),
  ('art-2', 'harmonie-doree', 'Harmonie Dorée [Exemple]', '2025', 'Acrylique, matière minérale en relief, résine et feuille d’or', NULL, NULL, 100, 'rond', 320000, 'EUR', 'available', 'Grand format circulaire au relief profond. [Données d’exemple — à valider]', '2026-12-01T10:00:00Z', '2026-12-01T10:00:00Z'),
  ('art-3', 'halo-d-azur', 'Halo d’Azur [Exemple]', '2024', 'Techniques mixtes en relief sur toile montée sur châssis bois, caisse américaine', 100, 100, NULL, 'carre', 360000, 'EUR', 'available', 'Sphère terrestre entourée d’un halo lumineux sur fond bleu nuit. [Données d’exemple — à valider]', '2026-12-01T10:00:00Z', '2026-12-01T10:00:00Z'),
  ('art-4', 'eclat-intime', 'Éclat Intime [Exemple]', '2025', 'Techniques mixtes en relief, pigments naturels et or sur toile, cadre bois clair', 50, 50, NULL, 'carre', 135000, 'EUR', 'reserved', 'Format intime réservé le temps d’un règlement en cours. [Données d’exemple — à valider]', '2026-12-01T10:00:00Z', '2026-12-01T10:00:00Z'),
  ('art-5', 'origine-iv', 'Origine IV [Exemple]', '2024', 'Techniques mixtes, matière sculptée et dorure sur toile', 100, 100, NULL, 'carre', 340000, 'EUR', 'available', 'Équilibre entre terres ocre-or et océans turquoise. [Données d’exemple — à valider]', '2026-12-01T10:00:00Z', '2026-12-01T10:00:00Z'),
  ('art-6', 'trilogie-planetaire', 'Trilogie Planétaire [Exemple]', '2024', 'Techniques mixtes en relief et feuille d’or sur trois toiles assorties', 240, 80, NULL, 'carre', 540000, 'EUR', 'sold', 'Ensemble de trois pièces uniques en collection privée. [Données d’exemple — à valider]', '2026-12-01T10:00:00Z', '2026-12-01T10:00:00Z');

INSERT OR IGNORE INTO artwork_images (id, artwork_id, r2_key, alt, position, created_at) VALUES
  ('img-1', 'art-1', '/demo/oeuvre-glacier.jpg', 'Œuvre ronde bleu glacier et or présentée sur mur clair', 0, '2026-12-01T10:00:00Z'),
  ('img-2', 'art-2', '/demo/oeuvre-piano.jpg', 'Œuvre circulaire bleu et or accrochée au-dessus d’un piano à queue', 0, '2026-12-01T10:00:00Z'),
  ('img-3', 'art-3', '/demo/oeuvre-escalier.jpg', 'Toile carrée représentant la Terre en relief bleu et or', 0, '2026-12-01T10:00:00Z'),
  ('img-4', 'art-4', '/demo/oeuvre-etagere.jpg', 'Œuvre carrée encadrée en bois clair sur étagère minimaliste', 0, '2026-12-01T10:00:00Z'),
  ('img-5', 'art-5', '/demo/oeuvre-salon.jpg', 'Toile carrée bleue et dorée dans un intérieur chaleureux', 0, '2026-12-01T10:00:00Z'),
  ('img-6', 'art-6', '/demo/oeuvre-triptyque.jpg', 'Triptyque de trois toiles carrées bleues et dorées en galerie', 0, '2026-12-01T10:00:00Z');

INSERT OR IGNORE INTO customers (id, email, full_name, phone, address_line1, postal_code, city, country, created_at, updated_at) VALUES
  ('cust-demo-1', 'camille.laurent@exemple.fr', 'Camille Laurent [Démo]', '+33 6 00 00 00 01', '12 Rue des Orfèvres', '67000', 'Strasbourg', 'FR', '2026-12-04T09:30:00Z', '2026-12-04T09:30:00Z'),
  ('cust-demo-2', 'marc.delacroix@exemple.fr', 'Marc Delacroix [Démo]', '+33 6 00 00 00 02', '8 Avenue Victor Hugo', '75016', 'Paris', 'FR', '2026-12-06T14:15:00Z', '2026-12-06T14:15:00Z');

INSERT OR IGNORE INTO orders (id, number, customer_id, status, payment_method, subtotal_cents, shipping_cents, vat_cents, total_cents, currency, shipping_name, shipping_address, shipping_postal_code, shipping_city, shipping_country, notes, created_at, updated_at) VALUES
  ('ord-demo-1', 'NF-2026-0001', 'cust-demo-1', 'paid', 'stripe', 540000, 0, 28152, 540000, 'EUR', 'Camille Laurent [Démo]', '12 Rue des Orfèvres', '67000', 'Strasbourg', 'FR', 'Commande de démonstration — prête à facturer ou préparer', '2026-12-04T09:30:00Z', '2026-12-04T09:35:00Z'),
  ('ord-demo-2', 'NF-2026-0002', 'cust-demo-2', 'awaiting_transfer', 'transfer', 135000, 8000, 7455, 143000, 'EUR', 'Marc Delacroix [Démo]', '8 Avenue Victor Hugo', '75016', 'Paris', 'FR', 'Virement en attente — référence NF-2026-0002', '2026-12-06T14:15:00Z', '2026-12-06T14:15:00Z');

INSERT OR IGNORE INTO order_items (id, order_id, artwork_id, title_snapshot, price_cents) VALUES
  ('oi-demo-1', 'ord-demo-1', 'art-6', 'Trilogie Planétaire [Exemple]', 540000),
  ('oi-demo-2', 'ord-demo-2', 'art-4', 'Éclat Intime [Exemple]', 135000);

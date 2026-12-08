-- Migration 0002: FAQ items managed by the artist + custom configurator & PayPal reference settings

CREATE TABLE IF NOT EXISTS faq_items (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_faq_items_pos ON faq_items(published, position ASC);

INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES
  ('custom_round_diameters', '50,80,100,120', '2026-12-08T17:00:00Z'),
  ('custom_square_sizes', '60x60,80x80,100x100,120x120', '2026-12-08T17:00:00Z'),
  ('paypal_handle', 'nathaliefalck (à configurer)', '2026-12-08T17:00:00Z'),
  ('display_prices', 'on_request', '2026-12-08T17:00:00Z');

INSERT OR IGNORE INTO faq_items (id, question, answer, position, published, created_at, updated_at) VALUES
  ('faq-1', 'Chaque œuvre est-elle bien unique ?', 'Oui. Toutes les toiles présentées dans la galerie sont des pièces uniques réalisées à la main par Nathalie Falck dans son atelier à Strasbourg. Chaque œuvre est signée et accompagnée de son certificat d’authenticité.', 1, 1, '2026-12-08T17:00:00Z', '2026-12-08T17:00:00Z'),
  ('faq-2', 'Comment commander une œuvre sur mesure ?', 'Utilisez le configurateur sur mesure pour choisir la forme (ronde ou carrée) et le format souhaité. Nathalie vous contacte sous 48 h pour échanger sur votre espace, la lumière de la pièce, les teintes dominantes et le délai de création.', 2, 1, '2026-12-08T17:00:00Z', '2026-12-08T17:00:00Z'),
  ('faq-3', 'Quels moyens de paiement sont acceptés ?', 'Dans un premier temps, le règlement s’effectue par virement bancaire (œuvre réservée 7 jours avec référence unique) ou via PayPal (références transmises lors de la confirmation). La réception du règlement est confirmée directement par l’artiste.', 3, 1, '2026-12-08T17:00:00Z', '2026-12-08T17:00:00Z'),
  ('faq-4', 'Comment se déroule la livraison ou le retrait à l’atelier ?', 'Les œuvres sont emballées sur mesure et expédiées avec assurance depuis Strasbourg, en France et en Europe. Il est également possible de venir retirer votre toile directement à l’atelier sur rendez-vous.', 4, 1, '2026-12-08T17:00:00Z', '2026-12-08T17:00:00Z'),
  ('faq-5', 'Puis-je visiter l’atelier à Strasbourg avant de choisir ?', 'Bien sûr. Nathalie accueille les visiteurs et collectionneurs sur rendez-vous à Strasbourg pour découvrir les reliefs et les nuances en lumière naturelle.', 5, 1, '2026-12-08T17:00:00Z', '2026-12-08T17:00:00Z');

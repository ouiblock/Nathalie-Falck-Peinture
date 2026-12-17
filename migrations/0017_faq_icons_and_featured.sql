-- Add bespoke gallery pictogram & featured highlight flag to FAQ items
ALTER TABLE faq_items ADD COLUMN icon TEXT NOT NULL DEFAULT 'spark';
ALTER TABLE faq_items ADD COLUMN featured INTEGER NOT NULL DEFAULT 0;

-- 1. Temps de production et de livraison (mise en avant)
INSERT INTO faq_items (id, question, answer, position, published, icon, featured, created_at, updated_at)
VALUES (
  'faq-delais',
  'Temps de production et de livraison',
  'Chaque création sur mesure demande entre 3 et 7 mois de réalisation à l’atelier à Strasbourg, afin de respecter les temps de travail de la matière en relief, des pigments, de séchage et de finition. Le règlement s’effectue à 100 % à la commande. Les œuvres disponibles en stock sont préparées et expédiées sous 5 à 10 jours ouvrés après validation du règlement, avec un suivi personnel par email à chaque étape.',
  1,
  1,
  'hourglass',
  1,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  question = excluded.question,
  answer = excluded.answer,
  position = excluded.position,
  published = 1,
  icon = excluded.icon,
  featured = excluded.featured,
  updated_at = datetime('now');

-- 2. La livraison (mise en avant)
INSERT INTO faq_items (id, question, answer, position, published, icon, featured, created_at, updated_at)
VALUES (
  'faq-4',
  'La livraison',
  'Les œuvres sont emballées sur mesure dans une protection renforcée et expédiées depuis Strasbourg avec suivi et assurance. Jusqu’au format 60×60 cm, l’envoi est assuré par Chronopost avec assurance (frais de préparation et d’envoi de 25 €, 30 € ou 35 € selon la taille). Pour les grands formats (à partir de 70 cm) ou les envois hors France métropolitaine, un transport adapté avec assurance est organisé sur devis personnalisé. Chaque toile voyage avec son certificat d’authenticité signé. Le retrait à l’atelier (19 bd de Nancy, Strasbourg) est également possible sur rendez-vous.',
  2,
  1,
  'shipping',
  1,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  question = excluded.question,
  answer = excluded.answer,
  position = excluded.position,
  published = 1,
  icon = excluded.icon,
  featured = excluded.featured,
  updated_at = datetime('now');

-- 3. Personnaliser sa commande (mise en avant)
INSERT INTO faq_items (id, question, answer, position, published, icon, featured, created_at, updated_at)
VALUES (
  'faq-2',
  'Personnaliser sa commande',
  'Vous pouvez commander une œuvre Gaïa entièrement personnalisée, pensée pour votre espace, votre lumière naturelle et les teintes souhaitées. Choisissez votre forme (ronde de 20 à 120 cm ou carrée de 30×30 à 150×150 cm) dans le configurateur interactif. Suppléments sur mesure : +100 € (carrés 40–60 cm et ronds 50–60 cm) ou +300 € (carrés 70–150 cm et ronds dès 70 cm). Options disponibles : Dragon Gaïa (+20 % dès 70×70 cm), Gold Gaïa (+30 % dès 100×100 cm) et dédicace manuscrite au dos de la toile. Nathalie échange personnellement avec vous sous 48 h.',
  3,
  1,
  'custom',
  1,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  question = excluded.question,
  answer = excluded.answer,
  position = excluded.position,
  published = 1,
  icon = excluded.icon,
  featured = excluded.featured,
  updated_at = datetime('now');

-- 4. Entretien des œuvres (mise en avant — à compléter par l’artiste dans le dashboard)
INSERT INTO faq_items (id, question, answer, position, published, icon, featured, created_at, updated_at)
VALUES (
  'faq-entretien',
  'Entretien des œuvres',
  'À compléter par Nathalie depuis le dashboard : pour préserver durablement les reliefs minéraux, les pigments et la feuille d’or, dépoussiérez délicatement votre toile à sec avec un pinceau souple (sans eau ni produit ménager), évitez l’exposition directe et prolongée au soleil ainsi que les pièces très humides, et manipulez toujours l’œuvre par les côtés du châssis.',
  4,
  1,
  'care',
  1,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  question = excluded.question,
  answer = excluded.answer,
  position = excluded.position,
  published = 1,
  icon = excluded.icon,
  featured = excluded.featured,
  updated_at = datetime('now');

-- Assign coherent icons & positions to existing secondary FAQ items
UPDATE faq_items SET icon = 'authenticity', position = 5, featured = 0, updated_at = datetime('now') WHERE id = 'faq-1';
UPDATE faq_items SET icon = 'payment', position = 6, featured = 0, updated_at = datetime('now') WHERE id = 'faq-3';
UPDATE faq_items SET icon = 'studio', position = 7, featured = 0, updated_at = datetime('now') WHERE id = 'faq-5';
UPDATE faq_items SET icon = 'editions', position = 8, featured = 0, updated_at = datetime('now') WHERE id = 'faq-boutique-editions';

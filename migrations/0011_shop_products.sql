-- Migration 0011: Boutique products (Éditions & Objets) configurable from dashboard
CREATE TABLE IF NOT EXISTS shop_products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'editions' CHECK (category IN ('editions', 'objets')),
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  price_cents INTEGER NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  status TEXT NOT NULL DEFAULT 'coming_soon' CHECK (status IN ('coming_soon', 'available', 'sold_out', 'hidden')),
  made_to_order INTEGER NOT NULL DEFAULT 0,
  non_contractual_photo INTEGER NOT NULL DEFAULT 1,
  image_src TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_shop_products_cat ON shop_products(status, category, position);

INSERT OR IGNORE INTO shop_products (
  id, slug, title, category, subtitle, description, price_cents, status, made_to_order, non_contractual_photo, image_src, position, is_demo, created_at, updated_at
) VALUES (
  'shop-calendrier-2027',
  'calendrier-art-2027-gaia',
  'Calendrier d’art 2027 « GAÏA »',
  'editions',
  'Édition 2027 · Production à la demande · 12 œuvres en relief',
  'Retrouvez douze créations originales de Nathalie Falck au fil des mois de l’année 2027, imprimées sur papier d’art épais. Chaque exemplaire est lancé en production à la demande après validation de votre commande.',
  0,
  'coming_soon',
  1,
  1,
  '/demo/boutique/calendrier-2027-gaia.jpg',
  1,
  1,
  '2026-12-10T10:00:00Z',
  '2026-12-10T10:00:00Z'
);

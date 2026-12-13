-- Migration 0015: Add stock_quantity to artworks (default 1) and seed known multi-unit stock

ALTER TABLE artworks ADD COLUMN stock_quantity INTEGER NOT NULL DEFAULT 1;

UPDATE artworks SET stock_quantity = 2 WHERE id IN ('stock-gaia-r60', 'stock-gaia-c60', 'stock-gaia-c70', 'stock-gaia-c80', 'stock-gaia-c100', 'stock-gaia-c120');
UPDATE artworks SET stock_quantity = 3 WHERE id IN ('stock-gaia-r80', 'stock-gaia-c50', 'stock-gaia-c90');
UPDATE artworks SET stock_quantity = 5 WHERE id IN ('stock-gaia-r70', 'stock-gaia-c40');

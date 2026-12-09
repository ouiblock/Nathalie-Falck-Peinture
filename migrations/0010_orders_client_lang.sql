-- Migration 0010: Store client language on orders for localized lifecycle emails
ALTER TABLE orders ADD COLUMN client_lang TEXT NOT NULL DEFAULT 'fr';

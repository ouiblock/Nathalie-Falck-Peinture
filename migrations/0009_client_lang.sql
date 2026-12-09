-- Migration 0009: Store client language on custom_requests for localized emails
ALTER TABLE custom_requests ADD COLUMN client_lang TEXT NOT NULL DEFAULT 'fr';

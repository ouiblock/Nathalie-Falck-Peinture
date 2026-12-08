-- Migration 0005: Secure hashed order lookup codes & RGPD self-service requests

ALTER TABLE orders ADD COLUMN lookup_code_hash TEXT;

CREATE TABLE IF NOT EXISTS rgpd_requests (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('export', 'delete', 'rectify')),
  order_number TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rgpd_requests_created ON rgpd_requests(created_at DESC);

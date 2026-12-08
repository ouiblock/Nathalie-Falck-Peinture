-- Migration 0006: Custom artwork consultation briefs from atelier assistant
CREATE TABLE IF NOT EXISTS custom_requests (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL DEFAULT '',
  client_email TEXT NOT NULL,
  shape TEXT NOT NULL DEFAULT 'rond' CHECK (shape IN ('rond', 'carre')),
  variant_name TEXT NOT NULL DEFAULT '',
  dimensions TEXT NOT NULL DEFAULT '',
  room TEXT NOT NULL DEFAULT '',
  natural_light TEXT NOT NULL DEFAULT '',
  desired_colors TEXT NOT NULL DEFAULT '',
  special_requests TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'replied')),
  artist_reply TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  replied_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_custom_requests_status ON custom_requests(status);
CREATE INDEX IF NOT EXISTS idx_custom_requests_created ON custom_requests(created_at DESC);

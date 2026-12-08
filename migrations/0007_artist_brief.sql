-- Migration 0007: Artist onboarding questionnaire responses
CREATE TABLE IF NOT EXISTS artist_brief_responses (
  id TEXT PRIMARY KEY,
  payload_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

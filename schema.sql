-- Cloudflare D1 schema for Paul The Pundit Obsidian Pinboard Guestbook
-- Privacy-safe: stores only SHA-256 hash of visitor IP (never raw IPs)

CREATE TABLE IF NOT EXISTS guestbook (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40),
  message TEXT DEFAULT '' CHECK (length(message) <= 140),
  ip_hash TEXT NOT NULL UNIQUE,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_guestbook_created_at
  ON guestbook (created_at DESC);

-- Cloudflare D1 schema for Paul The Pundit's Digital Hagia Sophia Guestbook
-- Privacy-safe: stores only SHA-256 hash of visitor IP (never raw IPs)

CREATE TABLE IF NOT EXISTS guestbook_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 40),
  message TEXT NOT NULL DEFAULT '' CHECK (length(message) <= 140),
  ip_hash TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_guestbook_created_at
  ON guestbook_entries (created_at DESC);

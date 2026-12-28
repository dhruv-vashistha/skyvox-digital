-- Website text and photos edited in /admin/website and /admin/photos (docs/site-content.md).
-- Photo files are in the PHOTOS KV namespace, not here.

-- One row per edited page section. JSON, holding only what differs from src/content/schema.ts.
CREATE TABLE IF NOT EXISTS site_content (
  section_id TEXT PRIMARY KEY,
  draft TEXT NOT NULL,
  published TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS site_photos (
  id TEXT PRIMARY KEY,
  ext TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  bytes INTEGER NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Other',
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- A single row. The built site carries the version it was made from (/content-version.json).
CREATE TABLE IF NOT EXISTS site_publish (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL,
  published_at INTEGER
);
INSERT OR IGNORE INTO site_publish (id, version) VALUES (1, 0);

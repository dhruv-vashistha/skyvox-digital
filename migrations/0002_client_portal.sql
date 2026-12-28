-- Client accounts, their lead schedules, and the leads prepared for them.
-- Separate from `leads`, which holds SkyVox's own website enquiries.
-- Times are unix seconds (UTC).

CREATE TABLE clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  company TEXT,
  email TEXT NOT NULL UNIQUE, -- always stored trimmed and lowercase
  password_salt TEXT, -- NULL until the client sets a password; see src/server/password.ts
  password_hash TEXT,
  setup_token_hash TEXT UNIQUE, -- one-time link for setting a password
  setup_expires_at INTEGER,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  last_login_at INTEGER
);

CREATE TABLE client_sessions (
  token_hash TEXT PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_client_sessions_client ON client_sessions (client_id);

CREATE TABLE client_login_attempts (
  key TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX idx_client_login_attempts ON client_login_attempts (key, at);

-- One row per run. A repeating schedule is saved as several rows.
CREATE TABLE lead_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  service TEXT NOT NULL,
  location TEXT NOT NULL,
  details TEXT,
  release_at INTEGER NOT NULL,
  cancelled_at INTEGER,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX idx_lead_schedules_client ON lead_schedules (client_id, release_at);
CREATE INDEX idx_lead_schedules_release ON lead_schedules (release_at);

-- A client sees a lead only when approved = 1 and its schedule's release_at has passed.
CREATE TABLE client_leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  schedule_id INTEGER NOT NULL REFERENCES lead_schedules (id) ON DELETE CASCADE,
  ref TEXT NOT NULL, -- the lead tool's own id; the same lead keeps it from run to run
  data TEXT NOT NULL, -- JSON of the fields the client may see (LEAD_FIELDS in src/server/admin-clients.ts)
  internal TEXT, -- JSON of everything else in the file; never sent to the client
  approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0, 1)),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  UNIQUE (schedule_id, ref)
);

-- The client's own progress on a lead. Kept by ref, so it carries over when a later run lists the lead again.
CREATE TABLE client_lead_status (
  client_id INTEGER NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  ref TEXT NOT NULL,
  status TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (client_id, ref)
);

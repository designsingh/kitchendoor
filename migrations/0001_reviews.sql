-- 86list review storage (Cloudflare D1 / SQLite).
-- Privacy: no names, emails or raw IPs are stored. rl_key is HMAC-SHA256(RL_SALT, ip + UTC date),
-- so it rotates daily and can't be reversed or linked across days. Used only for light rate limiting.

CREATE TABLE venue_suggestions (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  area         TEXT NOT NULL CHECK (length(area) BETWEEN 2 AND 60),
  address      TEXT CHECK (address IS NULL OR length(address) <= 120),
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  moderated_at TEXT,
  rl_key       TEXT NOT NULL
);

CREATE TABLE reviews (
  id             TEXT PRIMARY KEY,
  -- exactly one of: a listed venue (slug from lib/generated/jobs.json) or a suggested new place
  venue_slug     TEXT CHECK (venue_slug IS NULL OR length(venue_slug) <= 120),
  suggestion_id  TEXT REFERENCES venue_suggestions(id) ON DELETE CASCADE,
  venue_name     TEXT NOT NULL CHECK (length(venue_name) <= 120),  -- snapshot for moderators / the board
  role           TEXT NOT NULL CHECK (role IN ('line-cook','prep-cook','dishwasher','chef','server','bartender','host','other-boh','other-foh')),
  worked_when    TEXT CHECK (worked_when IS NULL OR worked_when IN ('now','under-1y','1-3y')),
  overall        INTEGER NOT NULL CHECK (overall BETWEEN 1 AND 5),
  pay            INTEGER CHECK (pay IS NULL OR pay BETWEEN 1 AND 5),
  tips           INTEGER CHECK (tips IS NULL OR tips BETWEEN 1 AND 5),
  tips_none      INTEGER NOT NULL DEFAULT 0 CHECK (tips_none IN (0, 1)),
  scheduling     INTEGER CHECK (scheduling IS NULL OR scheduling BETWEEN 1 AND 5),
  management     INTEGER CHECK (management IS NULL OR management BETWEEN 1 AND 5),
  safety         INTEGER CHECK (safety IS NULL OR safety BETWEEN 1 AND 5),
  again          TEXT NOT NULL CHECK (again IN ('yes','maybe','no')),
  body           TEXT CHECK (body IS NULL OR length(body) <= 600),
  own_experience INTEGER NOT NULL CHECK (own_experience = 1),
  status         TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  moderated_at   TEXT,
  rl_key         TEXT NOT NULL,
  CHECK ((venue_slug IS NOT NULL) <> (suggestion_id IS NOT NULL))
);

-- Takedown / dispute requests (the "report a review" path; works without a public email inbox).
CREATE TABLE reports (
  id          TEXT PRIMARY KEY,
  review_id   TEXT,
  venue       TEXT CHECK (venue IS NULL OR length(venue) <= 120),
  reason      TEXT NOT NULL CHECK (length(reason) BETWEEN 5 AND 1000),
  contact     TEXT CHECK (contact IS NULL OR length(contact) <= 200),
  status      TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  resolved_at TEXT,
  rl_key      TEXT NOT NULL
);

CREATE INDEX idx_reviews_venue_status ON reviews (venue_slug, status, created_at);
CREATE INDEX idx_reviews_status_created ON reviews (status, created_at);
CREATE INDEX idx_reviews_rl ON reviews (rl_key, created_at);
CREATE INDEX idx_suggestions_status ON venue_suggestions (status, created_at);
CREATE INDEX idx_suggestions_rl ON venue_suggestions (rl_key, created_at);
CREATE INDEX idx_reports_status ON reports (status, created_at);
CREATE INDEX idx_reports_rl ON reports (rl_key, created_at);

-- Review roles: add 'barista' and 'counter' (counter / cashier at a café or take-out). SQLite can't alter a CHECK constraint,
-- so the table is rebuilt with the same columns, rows copied across (there were none at the time of writing). Indexes recreated.
PRAGMA defer_foreign_keys = on;

CREATE TABLE reviews_new (
  id             TEXT PRIMARY KEY,
  venue_slug     TEXT CHECK (venue_slug IS NULL OR length(venue_slug) <= 120),
  suggestion_id  TEXT REFERENCES venue_suggestions(id) ON DELETE CASCADE,
  venue_name     TEXT NOT NULL CHECK (length(venue_name) <= 120),
  role           TEXT NOT NULL CHECK (role IN ('line-cook','prep-cook','dishwasher','chef','server','bartender','host','barista','counter','other-boh','other-foh')),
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
  venue_snapshot TEXT CHECK (venue_snapshot IS NULL OR length(venue_snapshot) <= 2000),
  wage_hourly    REAL CHECK (wage_hourly IS NULL OR (wage_hourly >= 10 AND wage_hourly <= 200)),
  tips_per_shift REAL CHECK (tips_per_shift IS NULL OR (tips_per_shift >= 0 AND tips_per_shift <= 2000)),
  tipout_pct     REAL CHECK (tipout_pct IS NULL OR (tipout_pct >= 0 AND tipout_pct <= 50)),
  worked_year    INTEGER CHECK (worked_year IS NULL OR (worked_year >= 2015 AND worked_year <= 2100)),
  src            TEXT CHECK (src IS NULL OR length(src) <= 24),
  CHECK ((venue_slug IS NOT NULL) <> (suggestion_id IS NOT NULL))
);

INSERT INTO reviews_new (id, venue_slug, suggestion_id, venue_name, role, worked_when, overall, pay, tips, tips_none, scheduling, management, safety, again, body, own_experience, status, created_at, moderated_at, rl_key, venue_snapshot, wage_hourly, tips_per_shift, tipout_pct, worked_year, src)
SELECT id, venue_slug, suggestion_id, venue_name, role, worked_when, overall, pay, tips, tips_none, scheduling, management, safety, again, body, own_experience, status, created_at, moderated_at, rl_key, venue_snapshot, wage_hourly, tips_per_shift, tipout_pct, worked_year, src FROM reviews;

DROP TABLE reviews;
ALTER TABLE reviews_new RENAME TO reviews;

CREATE INDEX idx_reviews_venue_status ON reviews (venue_slug, status, created_at);
CREATE INDEX idx_reviews_status_created ON reviews (status, created_at);
CREATE INDEX idx_reviews_rl ON reviews (rl_key, created_at);
CREATE INDEX idx_reviews_pay ON reviews (role, status) WHERE wage_hourly IS NOT NULL;

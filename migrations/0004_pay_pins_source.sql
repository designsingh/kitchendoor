-- Pay data (all optional; shown only as aggregates), featured pins, approved-suggestion slugs, coarse source.
ALTER TABLE reviews ADD COLUMN wage_hourly REAL CHECK (wage_hourly IS NULL OR (wage_hourly >= 10 AND wage_hourly <= 200));      -- CAD per hour, base wage before tips
ALTER TABLE reviews ADD COLUMN tips_per_shift REAL CHECK (tips_per_shift IS NULL OR (tips_per_shift >= 0 AND tips_per_shift <= 2000)); -- CAD, average tips per shift
ALTER TABLE reviews ADD COLUMN tipout_pct REAL CHECK (tipout_pct IS NULL OR (tipout_pct >= 0 AND tipout_pct <= 50));            -- % of tips paid out to tip-out / pool
ALTER TABLE reviews ADD COLUMN worked_year INTEGER CHECK (worked_year IS NULL OR (worked_year >= 2015 AND worked_year <= 2100));
ALTER TABLE reviews ADD COLUMN src TEXT CHECK (src IS NULL OR length(src) <= 24);  -- ?from= campaign label, aggregate use only

ALTER TABLE venue_suggestions ADD COLUMN slug TEXT;  -- set when approved; becomes the venue page id

CREATE TABLE featured_pins (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL CHECK (kind IN ('job', 'venue')),
  ref        TEXT NOT NULL CHECK (length(ref) BETWEEN 3 AND 120),   -- job id or venue slug (validated against the bundled real data)
  label      TEXT CHECK (label IS NULL OR length(label) <= 160),
  request_id TEXT,                                                  -- featured_requests.id, if it came from one
  starts_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_pins_active ON featured_pins (expires_at);
CREATE INDEX idx_reviews_pay ON reviews (role, status) WHERE wage_hourly IS NOT NULL;

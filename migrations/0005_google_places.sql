-- Guest-rating comparison on venue pages (Google Places API (New)).
-- We store ONLY the Google place_id (Google allows keeping place_id indefinitely) and whether it matched.
-- Ratings and review counts are never stored or cached: they are fetched live on every view (no-store).
CREATE TABLE google_places (
  venue_slug TEXT PRIMARY KEY CHECK (length(venue_slug) BETWEEN 1 AND 120),
  place_id   TEXT CHECK (place_id IS NULL OR length(place_id) <= 200),
  status     TEXT NOT NULL CHECK (status IN ('ok', 'none', 'mismatch')),   -- none = no search result, mismatch = result failed the name/address check
  checked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
-- Daily count of Google calls so the quota can never be blown by traffic. day = 'YYYY-MM-DD' counts Place Details (Enterprise SKU);
-- day = 's:YYYY-MM-DD' counts Text Search (IDs Only).
CREATE TABLE google_budget (
  day TEXT PRIMARY KEY,
  n   INTEGER NOT NULL DEFAULT 0
);

-- Snapshot of the listed venue (name, location, site) at review time, so the venue page can be rebuilt
-- (scripts/sync-reviewed-venues.mjs) even after its job postings drop out of jobs.json.
ALTER TABLE reviews ADD COLUMN venue_snapshot TEXT CHECK (venue_snapshot IS NULL OR length(venue_snapshot) <= 2000);

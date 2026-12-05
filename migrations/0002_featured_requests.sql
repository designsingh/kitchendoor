-- Featured listing requests ($49 CAD / 7 days). Nothing is charged on-site: a person follows up
-- with a payment link or invoice. Contact details are the employer's own, given to us on purpose,
-- used only to reply to this request. rl_key = daily-rotating HMAC (never a raw IP).
CREATE TABLE featured_requests (
  id            TEXT PRIMARY KEY,
  business_name TEXT NOT NULL CHECK (length(business_name) BETWEEN 2 AND 100),
  contact_name  TEXT NOT NULL CHECK (length(contact_name) BETWEEN 2 AND 80),
  contact_email TEXT NOT NULL CHECK (length(contact_email) BETWEEN 5 AND 120),
  phone         TEXT CHECK (phone IS NULL OR length(phone) <= 40),
  job_title     TEXT NOT NULL CHECK (length(job_title) BETWEEN 2 AND 100),
  role          TEXT NOT NULL CHECK (length(role) BETWEEN 2 AND 40),
  job_link      TEXT CHECK (job_link IS NULL OR length(job_link) <= 300),
  notes         TEXT CHECK (notes IS NULL OR length(notes) <= 1000),
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'contacted', 'closed')),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at    TEXT,
  rl_key        TEXT NOT NULL
);
CREATE INDEX idx_featured_status ON featured_requests (status, created_at);
CREATE INDEX idx_featured_rl ON featured_requests (rl_key, created_at);
